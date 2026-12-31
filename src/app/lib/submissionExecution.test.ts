import { describe, expect, it } from "vitest";
import {
  executionIssues,
  executionStage,
  executionStageView,
} from "./submissionExecution";

type Execution = ISubmissionDetail["execution"];
const job = (status: ExecutionJobStatus): Execution => ({
  status,
  startedAt: null,
  completedAt: null,
});
const test = (failureReason: TestFailureReason | null): ITestFeedback => ({
  position: 0,
  title: null,
  isHidden: false,
  status: failureReason ? "failed" : "passed",
  failureReason,
  marksAwarded: null,
  maxMarks: 1,
  message: null,
});
const assessment = (
  overrides: Partial<IAssessmentFeedback>,
): IAssessmentFeedback => ({
  status: "completed",
  visibility: "summary",
  gradingStrategy: "partial",
  score: 0,
  maxScore: 10,
  percentage: 0,
  passed: false,
  failureReason: null,
  message: null,
  feedback: null,
  evaluatedAt: null,
  ...overrides,
});

describe("executionStage", () => {
  it("follows the backend's statuses through execution", () => {
    expect(executionStage({ status: "pending", execution: null })).toBe(
      "pending",
    );
    expect(executionStage({ status: "queued", execution: job("queued") })).toBe(
      "queued",
    );
    expect(
      executionStage({ status: "running", execution: job("running") }),
    ).toBe("running");
    expect(
      executionStage({ status: "assessing", execution: job("succeeded") }),
    ).toBe("executed");
    expect(executionStage({ status: "cancelled", execution: null })).toBe(
      "cancelled",
    );
  });

  it("keeps a run that finished as executed when assessing it failed", () => {
    expect(
      executionStage({ status: "failed", execution: job("succeeded") }),
    ).toBe("executed");
    expect(
      executionStage({ status: "failed", execution: job("timed_out") }),
    ).toBe("failed");
  });

  it("words a failure as the platform's, not the learner's", () => {
    expect(executionStageView("failed")).toMatchObject({
      tone: "warning",
      label: "Failed",
    });
    expect(executionStageView("failed").description).toMatch(
      /says nothing about your code/,
    );
  });
});

describe("executionIssues", () => {
  it("finds nothing wrong in a clean run, or a wrong answer", () => {
    expect(
      executionIssues({
        status: "rejected",
        execution: job("succeeded"),
        assessment: assessment({ testCases: [test("wrong_answer")] }),
      }),
    ).toEqual([]);
  });

  it("tells compile, runtime, time and memory problems apart, with test counts", () => {
    expect(
      executionIssues({
        status: "rejected",
        execution: job("succeeded"),
        assessment: assessment({
          testCases: [
            test("runtime_error"),
            test("time_limit_exceeded"),
            test("time_limit_exceeded"),
            test("memory_limit_exceeded"),
          ],
        }),
      }),
    ).toEqual([
      { issue: "runtime_error", tests: 1 },
      { issue: "time_limit", tests: 2 },
      { issue: "memory_limit", tests: 1 },
    ]);
    expect(
      executionIssues({
        status: "rejected",
        execution: job("succeeded"),
        assessment: assessment({
          visibility: "score_only",
          failureReason: "compilation_error",
        }),
      }),
    ).toEqual([{ issue: "compilation_error", tests: null }]);
  });

  it("puts platform failures first, whatever else the tests say", () => {
    expect(
      executionIssues({
        status: "failed",
        execution: job("failed"),
        assessment: null,
      }),
    ).toEqual([{ issue: "infrastructure", tests: null }]);
    expect(
      executionIssues({
        status: "failed",
        execution: job("succeeded"),
        assessment: assessment({
          status: "error",
          failureReason: "infrastructure_error",
          testCases: [test("infrastructure_error"), test("runtime_error")],
        }),
      })[0],
    ).toEqual({ issue: "infrastructure", tests: 1 });
  });
});
