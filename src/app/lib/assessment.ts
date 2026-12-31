import type { StatusView } from "./progress";
import {
  EXECUTION_ISSUE_TITLES,
  testExecutionIssue,
} from "./submissionExecution";

/**
 * An assessment's outcome as the learner reads it. A completed one reads as passed
 * or not; one the platform couldn't finish never reads as a fail.
 */
export function assessmentStatus(
  assessment: Pick<IAssessmentFeedback, "status" | "passed">,
): StatusView {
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

export interface GradingView {
  name: string;
  description: string;
}

/**
 * Whether the tests carry different marks. The weighting setting itself stays on the
 * server; the learner sees it only through each test's maximum marks.
 */
export function hasWeightedTests(tests: ITestFeedback[] | undefined) {
  return new Set(tests?.map((test) => test.maxMarks)).size > 1;
}

/** How the exercise turns results into marks: a short name and a sentence. */
export function gradingView(assessment: IAssessmentFeedback): GradingView {
  switch (assessment.gradingStrategy) {
    case "binary":
      return {
        name: "All or nothing",
        description: "Full marks when every test passes, none otherwise.",
      };
    case "manual":
      return {
        name: "Reviewer",
        description: "A reviewer marks this exercise and may leave feedback.",
      };
    default:
      return hasWeightedTests(assessment.testCases)
        ? {
            name: "Weighted marks",
            description:
              "Each test that passes earns its marks, and some tests are worth more than others.",
          }
        : {
            name: "Partial marks",
            description: "Each test that passes earns its share of the marks.",
          };
  }
}

/** Whether a reviewer, not the tests, set the marks and wrote the feedback. */
export function isReviewed(assessment: IAssessmentFeedback) {
  return (
    assessment.gradingStrategy === "manual" && assessment.status === "completed"
  );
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

/**
 * A test's verdict as the learner reads it. A test the platform couldn't run reads
 * as that, never as a failure.
 */
export function testResultStatus(test: ITestFeedback): StatusView {
  if (test.status === "passed") return { tone: "success", label: "Passed" };
  if (test.status === "skipped") return { tone: "neutral", label: "Skipped" };
  if (test.failureReason === "infrastructure_error") {
    return { tone: "warning", label: "Couldn't run" };
  }
  if (test.failureReason === "wrong_answer") {
    return { tone: "error", label: "Wrong answer" };
  }
  const issue = testExecutionIssue(test.failureReason);
  if (issue) return { tone: "error", label: EXECUTION_ISSUE_TITLES[issue] };
  return { tone: "error", label: test.status === "error" ? "Error" : "Failed" };
}

/** A test's name: its title, or only its number when it is hidden. */
export function testName(test: ITestFeedback, number: number) {
  if (test.isHidden) return `Hidden test ${number}`;
  return `Test ${number}${test.title ? `: ${test.title}` : ""}`;
}

/** The marks a test earned, once the backend releases them. */
export function testMarksText(test: ITestFeedback) {
  if (test.marksAwarded === null) return null;
  return `${test.marksAwarded}/${test.maxMarks} ${test.maxMarks === 1 ? "mark" : "marks"}`;
}

const show = (value: unknown) => {
  if (typeof value === "string") return value;
  try {
    return JSON.stringify(value, null, 2) ?? String(value);
  } catch {
    return String(value);
  }
};

/** What a test expected: printed output as is, a function's result as JSON. */
export function expectedText(expected: unknown): string | null {
  if (expected === null || expected === undefined) return null;
  if (typeof expected === "object" && "value" in expected) {
    return JSON.stringify(expected.value) ?? String(expected.value);
  }
  return show(expected);
}

/** The call a function test makes, e.g. `add(1, 2)`. */
export function invocationText(
  invocation: NonNullable<ITestFeedback["invocation"]>,
) {
  const args = invocation.arguments.map(
    (arg) => JSON.stringify(arg) ?? "undefined",
  );
  return `${invocation.functionName}(${args.join(", ")})`;
}
