import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderWithRouter } from "@/test/render";
import { ExerciseIde } from "./ExerciseIde";

const api = vi.hoisted(() => ({
  learning: { module: vi.fn() },
  progress: { exercises: vi.fn() },
}));
vi.mock("@/app/lib/api", () => ({ default: api }));

const runner = vi.hoisted(() => ({ runJavaScript: vi.fn() }));
vi.mock("@/app/lib/codeRunner", () => runner);

// Monaco needs a real browser; a textarea keeps the editor's contract.
vi.mock("@/app/components/ui/code-editor", () => ({
  CodeEditor: (props: {
    value?: string;
    onChange?: (code: string) => void;
    "aria-label"?: string;
  }) => (
    <textarea
      aria-label={props["aria-label"]}
      value={props.value}
      onChange={(event) => props.onChange?.(event.target.value)}
    />
  ),
}));

vi.mock("@/app/components/layout/ThemeToggle", () => ({
  ThemeToggle: () => null,
}));
vi.mock("@/app/components/layout/UserMenu", () => ({ UserMenu: () => null }));

const EXERCISE = "00000000-0000-4000-8000-000000000001";
const MODULE = "00000000-0000-4000-8000-000000000002";

const file = (filePath: string, overrides: Partial<IExerciseFile> = {}) =>
  ({
    id: filePath,
    filePath,
    content: `// ${filePath}`,
    exerciseLanguageId: null,
    isEntryPoint: false,
    isReadOnly: false,
    isRequired: false,
    ...overrides,
  }) as IExerciseFile;

const exercise = (files: IExerciseFile[]) =>
  ({
    id: EXERCISE,
    moduleId: MODULE,
    title: "FizzBuzz",
    description: "Print the numbers.",
    samples: [],
    difficulty: "beginner",
    exerciseType: "coding",
    maxScore: 10,
    languages: [
      {
        id: "l1",
        isDefault: true,
        executionProfile: {
          language: "javascript",
          languageVersion: "ES2022",
          runtimeType: "browser",
        },
      },
    ],
    files,
  }) as unknown as IExerciseDetail;

const twoFiles = [
  file("main.js", { isEntryPoint: true }),
  file("util.js", { isReadOnly: true }),
];

const render = (files = twoFiles) =>
  renderWithRouter(<ExerciseIde exercise={exercise(files)} />);

describe("ExerciseIde", () => {
  beforeEach(() => {
    api.learning.module.mockResolvedValue({
      success: true,
      data: { id: MODULE, title: "Loops", courseId: MODULE },
    });
    api.progress.exercises.mockResolvedValue({ success: true, data: [] });
    runner.runJavaScript.mockResolvedValue({
      lines: [{ level: "log", text: "1 2 Fizz" }],
      durationMs: 4,
    });
  });

  it("lays out instructions, files, editor and output", () => {
    render();

    expect(
      screen.getByRole("region", { name: "Instructions" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("textbox", { name: "Editor for main.js" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Console" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(screen.getByRole("tab", { name: "Results" })).toBeInTheDocument();
    expect(
      screen.getByRole("separator", { name: "Resize instructions" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("separator", { name: "Resize output" }),
    ).toBeInTheDocument();
  });

  it("opens a file from the explorer", async () => {
    const user = userEvent.setup();
    render();

    const explorer = screen.getByRole("navigation", { name: "Files" });
    await user.click(
      within(explorer).getByRole("button", { name: /util\.js/ }),
    );

    expect(
      screen.getByRole("textbox", { name: "Editor for util.js" }),
    ).toBeInTheDocument();
    expect(
      within(explorer).getByRole("button", { name: /util\.js/ }),
    ).toHaveAttribute("aria-current", "true");
    expect(within(explorer).getByLabelText("Read-only")).toBeInTheDocument();
  });

  it("leaves the explorer out of single-file exercises", () => {
    render([file("main.js", { isEntryPoint: true })]);

    expect(
      screen.queryByRole("navigation", { name: "Files" }),
    ).not.toBeInTheDocument();
  });

  it("resizes panels from the keyboard and remembers the size", async () => {
    const user = userEvent.setup();
    render();

    const instructions = screen.getByRole("separator", {
      name: "Resize instructions",
    });
    instructions.focus();
    await user.keyboard("{ArrowRight}");
    expect(instructions).toHaveAttribute("aria-valuenow", "416");
    await user.keyboard("{Home}");
    expect(instructions).toHaveAttribute("aria-valuenow", "288");
    expect(localStorage.getItem("ide:instructions-width")).toBe("288");

    // The output panel sits below its handle, so moving up makes it taller.
    const output = screen.getByRole("separator", { name: "Resize output" });
    output.focus();
    await user.keyboard("{Shift>}{ArrowUp}{/Shift}");
    expect(output).toHaveAttribute("aria-valuenow", "288");
  });

  it("runs code into the console, apart from the assessment results", async () => {
    const user = userEvent.setup();
    render();

    await user.click(screen.getByRole("tab", { name: "Results" }));
    expect(screen.getByText("No assessment yet")).toBeInTheDocument();
    expect(screen.getByText(/your marks out of 10/)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Run" }));

    expect(runner.runJavaScript).toHaveBeenCalledWith("// main.js");
    expect(screen.getByRole("tab", { name: "Console" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(
      await screen.findByRole("log", { name: "Console output" }),
    ).toHaveTextContent("1 2 Fizz");
  });

  it("shows the submit control, unavailable until submissions are connected", () => {
    render();

    const submit = screen.getByRole("button", { name: "Submit" });
    expect(submit).toBeDisabled();
    expect(submit).toHaveAttribute("title", "Submitting isn't available yet");
  });
});
