import { screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { EXERCISE_ID } from "@/test/exercise";
import { renderWithRouter } from "@/test/render";
import { SubmissionSummary } from "./SubmissionSummary";

const test = (
  failureReason: TestFailureReason | null,
  status: TestCaseResultStatus = failureReason ? "failed" : "passed",
): ITestFeedback => ({
  position: 0,
  title: null,
  isHidden: true,
  status,
  failureReason,
  marksAwarded: 0,
  maxMarks: 1,
  message: null,
});

const assessment = (
  overrides: Partial<IAssessmentFeedback> = {},
): IAssessmentFeedback => ({
  status: "completed",
  visibility: "summary",
  gradingStrategy: "partial",
  score: 2,
  maxScore: 10,
  percentage: 20,
  passed: false,
  failureReason: null,
  message: null,
  feedback: null,
  evaluatedAt: null,
  ...overrides,
});

const submission = (
  overrides: Partial<ISubmissionDetail> = {},
): ISubmissionDetail => ({
  id: "00000000-0000-4000-8000-0000000000a1",
  exerciseId: EXERCISE_ID,
  context: "practice",
  attemptNumber: 2,
  status: "rejected",
  score: 2,
  maxScore: 10,
  passed: false,
  submittedAt: new Date().toISOString(),
  completedAt: null,
  createdAt: "",
  updatedAt: "",
  executionProfile: null,
  sourceSnapshot: [],
  feedback: null,
  execution: { status: "succeeded", startedAt: null, completedAt: null },
  contest: null,
  assessment: assessment(),
  ...overrides,
});

const render = (value: ISubmissionDetail) =>
  renderWithRouter(
    <SubmissionSummary submission={value} refreshFailed={false} />,
  );

describe("SubmissionSummary execution status", () => {
  it("tells runtime errors, timeouts and memory limits apart", () => {
    render(
      submission({
        assessment: assessment({
          testCases: [
            test("runtime_error"),
            test("time_limit_exceeded"),
            test("time_limit_exceeded"),
            test("memory_limit_exceeded"),
            test("wrong_answer"),
          ],
        }),
      }),
    );

    const problems = screen.getByRole("region", {
      name: "Problems running your code",
    });
    const items = within(problems).getAllByRole("listitem");
    expect(items.map((item) => item.textContent)).toEqual([
      "Runtime errorYour program stopped with an error in 1 test.",
      "Time limit exceededYour program ran out of time in 2 tests.",
      "Memory limit exceededYour program used more memory than it's allowed in 1 test.",
    ]);
    expect(
      screen.getByRole("region", { name: "Server execution" }),
    ).toHaveTextContent("Executed");
    expect(screen.queryByText("Platform problem")).not.toBeInTheDocument();
  });

  it("shows a compile error with the compiler's output", () => {
    render(
      submission({
        assessment: assessment({
          failureReason: "compilation_error",
          compileOutput: "main.py:1: SyntaxError",
          testCases: [test("compilation_error")],
        }),
      }),
    );

    expect(
      screen.getByRole("region", { name: "Problems running your code" }),
    ).toHaveTextContent("Compilation error");
    expect(screen.getByLabelText("Compiler output")).toHaveTextContent(
      "SyntaxError",
    );
  });

  it("never presents a platform failure as the learner's mistake", () => {
    render(
      submission({
        status: "failed",
        score: null,
        passed: null,
        execution: { status: "timed_out", startedAt: null, completedAt: null },
        assessment: null,
      }),
    );

    const execution = screen.getByRole("region", { name: "Server execution" });
    expect(execution).toHaveTextContent("Failed");
    expect(execution).toHaveTextContent("says nothing about your code");
    expect(screen.getByRole("alert")).toHaveTextContent("Platform problem");
    expect(
      screen.queryByRole("region", { name: "Problems running your code" }),
    ).not.toBeInTheDocument();
    // A lease that expired on the server is not the learner's time limit.
    expect(screen.queryByText("Time limit exceeded")).not.toBeInTheDocument();
  });

  it("shows cancelled and running attempts by their own stage", () => {
    const { unmount } = render(
      submission({ status: "cancelled", execution: null, assessment: null }),
    );
    expect(
      screen.getByRole("region", { name: "Server execution" }),
    ).toHaveTextContent("Cancelled");
    unmount();

    render(
      submission({
        status: "running",
        execution: { status: "running", startedAt: null, completedAt: null },
        assessment: null,
      }),
    );
    expect(
      within(
        screen.getByRole("region", { name: "Server execution" }),
      ).getByText("Running", { selector: "li" }),
    ).toHaveAttribute("aria-current", "step");
    expect(
      screen.getByRole("button", { name: "Cancel submission" }),
    ).toBeInTheDocument();
  });
});
