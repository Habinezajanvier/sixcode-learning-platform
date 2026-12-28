import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderWithRouter } from "@/test/render";
import { InstructionsPanel } from "./InstructionsPanel";

const api = vi.hoisted(() => ({ progress: { exercises: vi.fn() } }));
vi.mock("@/app/lib/api", () => ({ default: api }));

const EXERCISE = "00000000-0000-4000-8000-000000000001";
const MODULE = "00000000-0000-4000-8000-000000000002";

const language = (
  id: string,
  lang: string,
  version: string,
  isDefault = false,
) =>
  ({
    id,
    isDefault,
    executionProfile: {
      language: lang,
      languageVersion: version,
      runtimeType: "container",
    },
  }) as IExerciseLanguage;

const file = (filePath: string, overrides: Partial<IExerciseFile> = {}) =>
  ({
    filePath,
    content: "",
    isEntryPoint: false,
    isReadOnly: false,
    isRequired: false,
    ...overrides,
  }) as IExerciseFile;

const python = language("l1", "python", "3.8.1", true);
const exercise = {
  id: EXERCISE,
  moduleId: MODULE,
  title: "Sum of two numbers",
  description: "Add **two** integers.",
  instructions: "Read `a` and `b` from one line.",
  inputDescription: "Two integers separated by a space.",
  outputDescription: "Their sum.",
  samples: [
    { input: "2 3", output: "5" },
    { input: "-4 10", output: "6", explanation: "-4 + 10 = 6" },
  ],
  difficulty: "beginner",
  exerciseType: "coding",
  maxScore: 10,
  timeLimit: 1000,
  memoryLimit: 64,
  languages: [python, language("l2", "javascript", "18.15.0")],
  files: [],
  // What the backend may send but learners must never see.
  assessmentOverrides: { passingPercentage: 50 },
  testCases: [{ input: "999 1", expectedOutput: "1000", isHidden: true }],
} as unknown as IExerciseDetail;

const files = [
  file("main.py", { isEntryPoint: true, isRequired: true }),
  file("README.md", { isReadOnly: true }),
];

const render = (onOpenFile = vi.fn()) =>
  renderWithRouter(
    <InstructionsPanel
      exercise={exercise}
      language={python}
      files={files}
      entryPath="main.py"
      canRun={false}
      onOpenFile={onOpenFile}
    />,
  );

describe("InstructionsPanel", () => {
  beforeEach(() => {
    api.progress.exercises.mockImplementation(() =>
      Promise.resolve({
        success: true,
        data: [{ exerciseId: EXERCISE, status: "attempted", bestScore: 5 }],
      }),
    );
  });

  it("shows the summary with marks, limits and the learner's status", async () => {
    render();

    expect(
      screen.getByRole("heading", { name: "Sum of two numbers" }),
    ).toBeInTheDocument();
    expect(await screen.findByText("Attempted")).toBeInTheDocument();
    expect(screen.getByText("Your best").nextSibling).toHaveTextContent("5/10");
    expect(screen.getByText("Marks").nextSibling).toHaveTextContent("10 marks");
    expect(screen.getByText("Time limit").nextSibling).toHaveTextContent("1 s");
    expect(screen.getByText("Memory limit").nextSibling).toHaveTextContent(
      "64 MB",
    );
    expect(api.progress.exercises).toHaveBeenCalledWith(
      { moduleId: MODULE },
      expect.anything(),
    );
  });

  it("renders the problem, instructions, input/output and examples", () => {
    render();

    expect(screen.getByText("two").tagName).toBe("STRONG");
    expect(screen.getByText("a").tagName).toBe("CODE");
    expect(
      screen.getByText("Two integers separated by a space."),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Example 2" }),
    ).toBeInTheDocument();
    expect(screen.getByText("-4 + 10 = 6")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Copy input 2" }),
    ).toBeInTheDocument();
  });

  it("never shows hidden tests or assessment settings", () => {
    render();

    expect(screen.queryByText(/999 1/)).toBeNull();
    expect(screen.queryByText(/1000/)).toBeNull();
    expect(screen.queryByText(/passing/i)).toBeNull();
  });

  it("lists languages, marking the one in use", () => {
    render();

    expect(screen.getByText(/Python 3\.8\.1/)).toHaveAttribute(
      "aria-current",
      "true",
    );
    expect(screen.getByText(/JavaScript 18\.15\.0/)).not.toHaveAttribute(
      "aria-current",
    );
  });

  it("lists starter files and opens one in the editor", async () => {
    const onOpenFile = vi.fn();
    render(onOpenFile);

    const main = screen.getByRole("button", { name: "main.py" })
      .parentElement as HTMLElement;
    expect(within(main).getByText("Entry point")).toBeInTheDocument();
    expect(within(main).getByText("Required")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "README.md" }));
    expect(onOpenFile).toHaveBeenCalledWith("README.md");
  });

  it("explains how submitting works from the exercise's own settings", () => {
    render();

    const guide = screen
      .getByRole("heading", { name: "Submitting" })
      .closest("section") as HTMLElement;
    expect(guide).toHaveTextContent("Your program starts from main.py.");
    expect(guide).toHaveTextContent("README.md can be read but not changed.");
    expect(guide).toHaveTextContent("Scored out of 10 marks");
    expect(guide).toHaveTextContent("runs on our servers");
  });
});
