import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  browserExercise,
  COURSE_ID,
  EXERCISE_ID,
  exerciseFile,
  MODULE_ID,
} from "@/test/exercise";
import { renderWithRouter } from "@/test/render";
import { ExerciseIde } from "./ExerciseIde";

const api = vi.hoisted(() => ({
  learning: { module: vi.fn(), exercises: vi.fn() },
  progress: { exercises: vi.fn() },
  submissions: {
    list: vi.fn(),
    get: vi.fn(),
    create: vi.fn(),
    cancel: vi.fn(),
  },
}));
vi.mock("@/app/lib/api", () => ({ default: api }));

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

const SUBMISSION_ID = "00000000-0000-4000-8000-0000000000a1";

/** A Python exercise the backend executes (a Judge0 container profile). */
const serverExercise = () => {
  const exercise = browserExercise([
    exerciseFile("main.py", { isEntryPoint: true }),
    exerciseFile("data.txt", { isReadOnly: true }),
  ]);
  exercise.languages[0].executionProfile = {
    ...exercise.languages[0].executionProfile,
    language: "python",
    languageVersion: "3.8.1",
    runtimeType: "container",
  };
  return exercise;
};

const detail = (overrides: Partial<ISubmissionDetail> = {}) => ({
  success: true,
  data: {
    id: SUBMISSION_ID,
    exerciseId: EXERCISE_ID,
    context: "practice",
    attemptNumber: 1,
    status: "queued",
    score: null,
    maxScore: 10,
    passed: null,
    submittedAt: new Date().toISOString(),
    completedAt: null,
    executionProfile: { id: "p", language: "python", languageVersion: "3.8.1" },
    sourceSnapshot: [],
    feedback: null,
    execution: null,
    contest: null,
    assessment: null,
    ...overrides,
  },
});

const page = (data: unknown[]) => ({
  success: true,
  data,
  meta: { page: 1, total: data.length, hasNext: false },
});

const render = () =>
  renderWithRouter(<ExerciseIde exercise={serverExercise()} />);

describe("submitting an exercise", () => {
  beforeEach(() => {
    api.learning.module.mockResolvedValue({
      success: true,
      data: { id: MODULE_ID, title: "Loops", courseId: COURSE_ID },
    });
    api.learning.exercises.mockResolvedValue(page([]));
    api.progress.exercises.mockResolvedValue({ success: true, data: [] });
    api.submissions.list.mockResolvedValue(page([]));
    api.submissions.create.mockResolvedValue(detail());
    api.submissions.get.mockResolvedValue(detail());
  });

  it("sends the workspace in its language through the backend, then follows the attempt", async () => {
    const user = userEvent.setup();
    render();

    await user.click(screen.getByRole("tab", { name: "Results" }));
    expect(await screen.findByText("No submissions yet")).toBeInTheDocument();
    await user.type(
      screen.getByRole("textbox", { name: "Editor for main.py" }),
      "\nprint(1)",
    );
    await user.click(screen.getByRole("button", { name: "Submit" }));

    const [body, options] = api.submissions.create.mock.calls[0];
    expect(body).toEqual({
      exerciseId: EXERCISE_ID,
      exerciseLanguageId: "l1",
      sourceSnapshot: [
        { path: "data.txt", content: "// data.txt" },
        { path: "main.py", content: "// main.py\nprint(1)" },
      ],
    });
    expect(options.idempotencyKey).toEqual(expect.any(String));

    const attempt = await screen.findByRole("region", {
      name: "Latest submission",
    });
    expect(attempt).toHaveTextContent("Attempt 1");
    expect(attempt).toHaveTextContent("Queued");
    const execution = within(attempt).getByRole("region", {
      name: "Server execution",
    });
    expect(
      within(execution).getByText("Queued", { selector: "li" }),
    ).toHaveAttribute("aria-current", "step");
    expect(execution).toHaveTextContent("Waiting for a free runner");
    expect(screen.getByRole("button", { name: "Submit" })).toBeDisabled();
  });

  it("polls until the backend settles the attempt", async () => {
    api.submissions.get
      .mockResolvedValueOnce(detail({ status: "running" }))
      .mockResolvedValue(
        detail({
          status: "accepted",
          score: 10,
          passed: true,
          assessment: {
            status: "completed",
            visibility: "summary",
            gradingStrategy: "binary",
            score: 10,
            maxScore: 10,
            percentage: 100,
            passed: true,
            failureReason: null,
            message: null,
            feedback: null,
            evaluatedAt: null,
          },
        }),
      );
    const user = userEvent.setup();
    render();

    await user.click(screen.getByRole("button", { name: "Submit" }));

    const attempt = await screen.findByRole("region", {
      name: "Latest submission",
    });
    await within(attempt).findByText("Accepted", {}, { timeout: 4000 });
    expect(attempt).toHaveTextContent("10/10");
    expect(api.submissions.list.mock.calls.length).toBeGreaterThan(1);
    expect(screen.getByRole("button", { name: "Submit" })).toBeEnabled();
  });

  it("cancels an attempt after asking", async () => {
    api.submissions.cancel.mockResolvedValue({
      success: true,
      data: { id: SUBMISSION_ID, status: "cancelled" },
    });
    const user = userEvent.setup();
    render();

    await user.click(screen.getByRole("button", { name: "Submit" }));
    await user.click(
      await screen.findByRole("button", { name: "Cancel submission" }),
    );
    const dialog = screen.getByRole("alertdialog");
    await user.click(
      within(dialog).getByRole("button", { name: "Cancel submission" }),
    );

    expect(api.submissions.cancel).toHaveBeenCalledWith(SUBMISSION_ID);
  });

  it("shows the learner's latest attempt when the page opens", async () => {
    api.submissions.list.mockResolvedValue(page([{ id: SUBMISSION_ID }]));
    api.submissions.get.mockResolvedValue(
      detail({
        status: "failed",
        assessment: {
          status: "error",
          message:
            "Your submission could not be assessed because of a platform problem. This does not count against you.",
        } as IAssessmentFeedback,
      }),
    );
    const user = userEvent.setup();
    render();

    await user.click(screen.getByRole("tab", { name: "Results" }));

    const attempt = await screen.findByRole("region", {
      name: "Latest submission",
    });
    expect(attempt).toHaveTextContent("Couldn't be checked");
    expect(within(attempt).getByRole("alert")).toHaveTextContent(
      "because of a platform problem",
    );
    expect(
      within(attempt).queryByRole("button", { name: "Cancel submission" }),
    ).not.toBeInTheDocument();
  });
});
