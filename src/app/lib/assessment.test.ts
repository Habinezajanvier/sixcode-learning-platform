import { describe, expect, it } from "vitest";
import {
  assessmentStatus,
  gradingStrategyText,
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

  it("explains each grading strategy", () => {
    expect(gradingStrategyText("binary")).toMatch(/All or nothing/);
    expect(gradingStrategyText("manual")).toBe("Marked by a reviewer.");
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
