import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { EXERCISE_ID } from "@/test/exercise";
import { ExecutionResults } from "./ExecutionResults";

const run = (overrides: Partial<ITestFeedback> = {}): ITestFeedback => ({
  position: 0,
  title: "Two positives",
  isHidden: false,
  status: "passed",
  failureReason: null,
  marksAwarded: 1,
  maxMarks: 1,
  message: null,
  input: "2 3",
  expected: "5",
  actual: { output: "5\n" },
  stderr: null,
  execution: { timeMs: 42, memoryKb: 9216, exitCode: 0 },
  ...overrides,
});

const submission = (
  testCases: ITestFeedback[],
  visibility: FeedbackVisibility = "detailed",
): ISubmissionDetail => ({
  id: "s",
  exerciseId: EXERCISE_ID,
  context: "practice",
  attemptNumber: 1,
  status: "rejected",
  score: 1,
  maxScore: 2,
  passed: false,
  submittedAt: "",
  completedAt: null,
  createdAt: "",
  updatedAt: "",
  executionProfile: null,
  sourceSnapshot: [],
  feedback: null,
  execution: {
    status: "succeeded",
    startedAt: "2026-01-01T10:00:00.000Z",
    completedAt: "2026-01-01T10:00:01.400Z",
  },
  contest: null,
  assessment: {
    status: "completed",
    visibility,
    gradingStrategy: "partial",
    score: 1,
    maxScore: 2,
    percentage: 50,
    passed: false,
    failureReason: null,
    message: null,
    feedback: null,
    evaluatedAt: null,
    testCases,
  },
});

// What `summary` visibility sends: the outcome without the run.
const summaryOnly: ITestFeedback = {
  position: 0,
  title: "Two positives",
  isHidden: false,
  status: "passed",
  failureReason: null,
  marksAwarded: 1,
  maxMarks: 1,
  message: null,
};

describe("ExecutionResults", () => {
  it("shows each visible run's output, exit code, time and memory", () => {
    render(
      <ExecutionResults
        submission={submission([
          run(),
          run({
            title: "Divide by zero",
            status: "failed",
            failureReason: "runtime_error",
            actual: null,
            stderr: "ZeroDivisionError: division by zero",
            execution: { timeMs: null, memoryKb: 512, exitCode: 1 },
          }),
        ])}
      />,
    );

    expect(
      screen.getByText("The server ran your code in 1.4 s."),
    ).toBeInTheDocument();

    const first = screen.getByRole("region", { name: "Test 1: Two positives" });
    expect(first).toHaveTextContent("Ran to the end");
    expect(first).toHaveTextContent("Exit code0");
    expect(first).toHaveTextContent("Time42 ms");
    expect(first).toHaveTextContent("Memory9.0 MB");
    expect(within(first).getByText("5")).toBeInTheDocument();

    const second = screen.getByRole("region", {
      name: "Test 2: Divide by zero",
    });
    expect(second).toHaveTextContent("Runtime error");
    expect(second).toHaveTextContent("Exit code1");
    expect(second).toHaveTextContent("Time—");
    expect(second).toHaveTextContent("ZeroDivisionError: division by zero");
  });

  it("shows a function test's returned value", () => {
    render(
      <ExecutionResults
        submission={submission([run({ actual: { value: { total: 3 } } })])}
      />,
    );

    expect(screen.getByText("Returned")).toBeInTheDocument();
    expect(screen.getByText(/"total": 3/)).toBeInTheDocument();
  });

  it("never shows a hidden test's output, only that it ran", () => {
    render(
      <ExecutionResults
        submission={submission([
          run(),
          run({
            title: null,
            isHidden: true,
            actual: { output: "secret expected output" },
            stderr: "secret error",
          }),
        ])}
      />,
    );

    expect(screen.getAllByRole("region", { name: /^Test/ })).toHaveLength(1);
    expect(screen.queryByText(/secret/)).not.toBeInTheDocument();
    expect(
      screen.getByText("1 hidden test also ran; their output stays private."),
    ).toBeInTheDocument();
  });

  it("explains when the exercise shows no run output", () => {
    const { unmount } = render(
      <ExecutionResults submission={submission([summaryOnly], "summary")} />,
    );
    expect(
      screen.getByText(
        "This exercise doesn't show learners what each test printed.",
      ),
    ).toBeInTheDocument();
    unmount();

    render(
      <ExecutionResults
        submission={submission([
          run({ isHidden: true }),
          run({ isHidden: true }),
        ])}
      />,
    );
    expect(
      screen.getByText(
        "Your code ran against 2 hidden tests; their output stays private.",
      ),
    ).toBeInTheDocument();
  });
});
