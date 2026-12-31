import { describe, expect, it } from "vitest";
import {
  assessmentStatus,
  expectedText,
  invocationText,
  testMarksText,
  testName,
  testResultStatus,
  gradingView,
  isReviewed,
  testSummaryText,
} from "./assessment";

const feedback = (
  overrides: Partial<IAssessmentFeedback>,
): IAssessmentFeedback => ({
  status: "completed",
  visibility: "summary",
  gradingStrategy: "partial",
  score: 5,
  maxScore: 10,
  percentage: 50,
  passed: false,
  failureReason: null,
  message: null,
  feedback: null,
  evaluatedAt: null,
  ...overrides,
});

describe("assessment wording", () => {
  it("reads a completed assessment as passed or not", () => {
    expect(assessmentStatus(feedback({ passed: true }))).toEqual({
      tone: "success",
      label: "Passed",
    });
    expect(assessmentStatus(feedback({ passed: false })).label).toBe(
      "Not passed",
    );
  });

  it("never reads a platform failure or a pending review as a fail", () => {
    expect(assessmentStatus(feedback({ status: "error" }))).toEqual({
      tone: "warning",
      label: "Couldn't be assessed",
    });
    expect(
      assessmentStatus(feedback({ status: "awaiting_review", passed: null }))
        .tone,
    ).toBe("info");
  });

  it("names each grading strategy, spotting weighted tests by their marks", () => {
    const test = (maxMarks: number) => ({ maxMarks }) as ITestFeedback;
    expect(gradingView(feedback({ gradingStrategy: "binary" })).name).toBe(
      "All or nothing",
    );
    expect(gradingView(feedback({ testCases: [test(2), test(2)] })).name).toBe(
      "Partial marks",
    );
    expect(gradingView(feedback({ testCases: [test(1), test(3)] })).name).toBe(
      "Weighted marks",
    );
    expect(gradingView(feedback({ gradingStrategy: "manual" })).name).toBe(
      "Reviewer",
    );
  });

  it("treats only a completed manual assessment as reviewed", () => {
    expect(
      isReviewed(feedback({ gradingStrategy: "manual", status: "completed" })),
    ).toBe(true);
    expect(
      isReviewed(
        feedback({ gradingStrategy: "manual", status: "awaiting_review" }),
      ),
    ).toBe(false);
    expect(isReviewed(feedback({}))).toBe(false);
  });

  it("summarises the tests, keeping platform problems apart", () => {
    expect(
      testSummaryText({
        total: 5,
        passed: 3,
        failed: 1,
        skipped: 0,
        errored: 1,
      }),
    ).toBe(
      "3 of 5 tests passed · 1 failed · 1 couldn't run because of a platform problem",
    );
    expect(
      testSummaryText({
        total: 1,
        passed: 1,
        failed: 0,
        skipped: 0,
        errored: 0,
      }),
    ).toBe("1 of 1 test passed");
  });
});

const testCase = (overrides: Partial<ITestFeedback> = {}): ITestFeedback => ({
  position: 1,
  title: "Adds two numbers",
  isHidden: false,
  status: "passed",
  failureReason: null,
  marksAwarded: 2,
  maxMarks: 2,
  message: null,
  ...overrides,
});

describe("test result wording", () => {
  it("names each verdict, keeping platform problems apart from failures", () => {
    expect(testResultStatus(testCase()).label).toBe("Passed");
    expect(
      testResultStatus(
        testCase({ status: "failed", failureReason: "wrong_answer" }),
      ),
    ).toEqual({ tone: "error", label: "Wrong answer" });
    expect(
      testResultStatus(
        testCase({ status: "error", failureReason: "time_limit_exceeded" }),
      ).label,
    ).toBe("Time limit exceeded");
    expect(
      testResultStatus(
        testCase({ status: "error", failureReason: "infrastructure_error" }),
      ),
    ).toEqual({ tone: "warning", label: "Couldn't run" });
    expect(testResultStatus(testCase({ status: "skipped" })).tone).toBe(
      "neutral",
    );
  });

  it("never names a hidden test by its title", () => {
    expect(testName(testCase(), 1)).toBe("Test 1: Adds two numbers");
    expect(testName(testCase({ isHidden: true, title: "Secret" }), 3)).toBe(
      "Hidden test 3",
    );
  });

  it("shows marks only once released", () => {
    expect(testMarksText(testCase({ marksAwarded: 1 }))).toBe("1/2 marks");
    expect(testMarksText(testCase({ marksAwarded: null }))).toBeNull();
  });

  it("formats expected results and calls", () => {
    expect(expectedText("3\n")).toBe("3\n");
    expect(expectedText({ value: [1, 2] })).toBe("[1,2]");
    expect(expectedText(null)).toBeNull();
    expect(invocationText({ functionName: "add", arguments: [1, "two"] })).toBe(
      'add(1, "two")',
    );
  });
});
