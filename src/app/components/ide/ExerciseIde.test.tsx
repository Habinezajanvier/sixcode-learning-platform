import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  browserExercise as exercise,
  COURSE_ID,
  exerciseFile as file,
  MODULE_ID as MODULE,
} from "@/test/exercise";
import { renderWithRouter } from "@/test/render";
import { ExerciseIde } from "./ExerciseIde";

const api = vi.hoisted(() => ({
  learning: { module: vi.fn(), exercises: vi.fn() },
  progress: { exercises: vi.fn() },
}));
vi.mock("@/app/lib/api", () => ({ default: api }));

const runner = vi.hoisted(() => ({ runProgram: vi.fn(), stop: vi.fn() }));
vi.mock("@/app/lib/execution/engine", () => ({
  runProgram: runner.runProgram,
}));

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
      data: { id: MODULE, title: "Loops", courseId: COURSE_ID },
    });
    api.learning.exercises.mockResolvedValue({
      success: true,
      data: [],
      meta: { page: 1, hasNext: false },
    });
    api.progress.exercises.mockResolvedValue({ success: true, data: [] });
    runner.runProgram.mockImplementation((_plan, _files, options) => {
      const line = { level: "log", text: "1 2 Fizz" };
      options.onStart();
      options.onLine(line);
      return {
        stop: runner.stop,
        result: Promise.resolve({
          status: "succeeded",
          lines: [line],
          errors: [],
          durationMs: 4,
        }),
      };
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

    expect(runner.runProgram).toHaveBeenCalledWith(
      {
        mode: "console",
        entry: "main.js",
        runtime: "javascript",
        compile: false,
      },
      [
        { path: "main.js", content: "// main.js" },
        { path: "util.js", content: "// util.js" },
      ],
      expect.any(Object),
    );
    expect(screen.getByRole("tab", { name: "Console" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(
      await screen.findByRole("log", { name: "Console output" }),
    ).toHaveTextContent("1 2 Fizz");
  });

  it("shows compile errors with where they happened", async () => {
    runner.runProgram.mockReturnValue({
      stop: runner.stop,
      result: Promise.resolve({
        status: "compile-error",
        lines: [],
        errors: [
          {
            kind: "compile",
            message: 'Expected ";"',
            file: "main.js",
            line: 2,
            column: 5,
          },
        ],
        durationMs: 0,
      }),
    });
    const user = userEvent.setup();
    render();

    await user.click(screen.getByRole("button", { name: "Run" }));

    const log = await screen.findByRole("log", { name: "Console output" });
    await within(log).findByText("Your code didn't compile:");
    expect(log).toHaveTextContent('main.js:2:5 Expected ";"');
  });

  it("tells a runner that couldn't start apart from a mistake in the code", async () => {
    runner.runProgram.mockReturnValue({
      stop: runner.stop,
      result: Promise.resolve({
        status: "unavailable",
        lines: [],
        errors: [{ kind: "setup", message: "Python didn't download." }],
        durationMs: 0,
      }),
    });
    const user = userEvent.setup();
    render();

    await user.click(screen.getByRole("button", { name: "Run" }));

    const log = await screen.findByRole("log", { name: "Console output" });
    await within(log).findByText(/The runner couldn't start/);
    expect(log).toHaveTextContent("Python didn't download.");
    expect(log).not.toHaveTextContent("didn't compile");
  });

  it("renders a page in the Preview tab and stops it on clear", async () => {
    const user = userEvent.setup();
    render([file("index.html", { isEntryPoint: true }), file("app.js")]);

    expect(screen.getByRole("tab", { name: "Preview" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Run" }));

    const [plan, , options] = runner.runProgram.mock.calls[0];
    expect(plan).toEqual({
      mode: "preview",
      entry: "index.html",
      html: "index.html",
    });
    expect(options.previewContainer).toBeInstanceOf(HTMLElement);
    expect(screen.getByRole("tab", { name: "Preview" })).toHaveAttribute(
      "aria-selected",
      "true",
    );

    await user.click(screen.getByRole("button", { name: "Clear output" }));
    expect(runner.stop).toHaveBeenCalled();
  });

  it("shows the submit control, unavailable until submissions are connected", () => {
    render();

    const submit = screen.getByRole("button", { name: "Submit" });
    expect(submit).toBeDisabled();
    expect(submit).toHaveAttribute("title", "Submitting isn't available yet");
  });
});
