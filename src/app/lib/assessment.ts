import type { StatusView } from "./progress";

/**
 * An assessment's outcome as the learner reads it. A completed one reads as passed
 * or not; one the platform couldn't finish never reads as a fail.
 */
export function assessmentStatus(assessment: IAssessmentFeedback): StatusView {
  switch (assessment.status) {
    case "pending":
      return { tone: "active", label: "Assessing" };
    case "awaiting_review":
      return { tone: "info", label: "Awaiting review" };
    case "error":
      return { tone: "warning", label: "Couldn't be assessed" };
    default:
      if (assessment.passed === null)
        return { tone: "neutral", label: "Assessed" };
      return assessment.passed
        ? { tone: "success", label: "Passed" }
        : { tone: "error", label: "Not passed" };
  }
}

const STRATEGIES: Record<GradingStrategy, string> = {
  binary: "All or nothing: full marks only when every test passes.",
  partial: "Marks for each test that passes.",
  manual: "Marked by a reviewer.",
};

/** How the exercise turns results into marks, in a sentence. */
export function gradingStrategyText(strategy: GradingStrategy) {
  return STRATEGIES[strategy] ?? null;
}

/**
 * The test counts in words, e.g. "3 of 5 tests passed". Tests the platform couldn't
 * run are named apart from failures.
 */
export function testSummaryText(
  tests: NonNullable<IAssessmentFeedback["tests"]>,
) {
  const parts = [
    `${tests.passed} of ${tests.total} ${tests.total === 1 ? "test" : "tests"} passed`,
  ];
  if (tests.failed) parts.push(`${tests.failed} failed`);
  if (tests.skipped) parts.push(`${tests.skipped} skipped`);
  if (tests.errored) {
    parts.push(`${tests.errored} couldn't run because of a platform problem`);
  }
  return parts.join(" · ");
}
