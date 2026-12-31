import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AssessmentSummary } from "./AssessmentSummary";

const assessment = (
  overrides: Partial<IAssessmentFeedback> = {},
): IAssessmentFeedback => ({
  status: "completed",
  visibility: "summary",
  gradingStrategy: "partial",
  score: 6,
  maxScore: 10,
  percentage: 60,
  passed: false,
  failureReason: null,
  message: null,
  feedback: "Handle the empty list.\nThen try again.",
  evaluatedAt: new Date(Date.now() - 120_000).toISOString(),
  tests: { total: 5, passed: 3, failed: 2, skipped: 0, errored: 0 },
  ...overrides,
});

const submission = (overrides: Partial<IAssessmentFeedback> | null = {}) =>
  ({
    status: "rejected",
    assessment: overrides && assessment(overrides),
  }) as ISubmissionDetail;

const section = () => screen.getByRole("region", { name: "Assessment" });
const test = (maxMarks: number) => ({ maxMarks }) as ITestFeedback;

describe("AssessmentSummary", () => {
  it("shows the marks, outcome, grading, tests, time and feedback as given", () => {
    render(<AssessmentSummary submission={submission()} />);

    expect(within(section()).getByText("Not passed")).toBeInTheDocument();
    expect(section()).toHaveTextContent("6/10 (60%)");
    expect(
      screen.getByRole("progressbar", { name: "Marks earned" }),
    ).toHaveAttribute("aria-valuenow", "60");
    expect(section()).toHaveTextContent("GradingPartial marks");
    expect(section()).toHaveTextContent("3 of 5 tests passed · 2 failed");
    expect(section()).toHaveTextContent("Assessed2 minutes ago");
    expect(screen.getByRole("figure", { name: "Feedback" })).toHaveTextContent(
      "Handle the empty list. Then try again.",
    );
  });

  it("never recomputes the marks", () => {
    render(
      <AssessmentSummary
        submission={submission({ score: 7, percentage: 55, passed: true })}
      />,
    );
    expect(section()).toHaveTextContent("7/10 (55%)");
    expect(within(section()).getByText("Passed")).toBeInTheDocument();
  });

  it("explains all-or-nothing grading", () => {
    render(
      <AssessmentSummary
        submission={submission({
          gradingStrategy: "binary",
          score: 0,
          percentage: 0,
        })}
      />,
    );
    expect(section()).toHaveTextContent("GradingAll or nothing");
    expect(section()).toHaveTextContent(
      "Full marks when every test passes, none otherwise.",
    );
  });

  it("calls partial grading weighted when tests carry different marks", () => {
    render(
      <AssessmentSummary
        submission={submission({ testCases: [test(1), test(4)] })}
      />,
    );
    expect(section()).toHaveTextContent("GradingWeighted marks");
    expect(section()).toHaveTextContent("some tests are worth more");
  });

  it("shows a reviewer's marks and feedback once reviewed", () => {
    render(
      <AssessmentSummary
        submission={submission({
          gradingStrategy: "manual",
          score: 8,
          percentage: 80,
          passed: true,
          tests: undefined,
          feedback: "Clear structure.",
        })}
      />,
    );
    expect(section()).toHaveTextContent("GradingReviewer");
    expect(section()).toHaveTextContent("8/10 (80%)");
    expect(section()).toHaveTextContent("Reviewed2 minutes ago");
    expect(
      screen.getByRole("figure", { name: "Reviewer feedback" }),
    ).toHaveTextContent("Clear structure.");
  });

  it("waits for a reviewer without showing marks or a verdict", () => {
    render(
      <AssessmentSummary
        submission={submission({
          status: "awaiting_review",
          gradingStrategy: "manual",
          score: null,
          percentage: null,
          passed: null,
          feedback: null,
          evaluatedAt: null,
          tests: undefined,
          message: "Your submission is waiting for a reviewer",
        })}
      />,
    );
    expect(within(section()).getByText("Awaiting review")).toBeInTheDocument();
    expect(section()).toHaveTextContent("MarksNot available yet");
    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
    expect(section()).toHaveTextContent(
      "Your submission is waiting for a reviewer",
    );
    expect(section()).not.toHaveTextContent(/passed/i);
  });

  it("explains a missing assessment by the submission's state", () => {
    const { rerender } = render(
      <AssessmentSummary
        submission={{ ...submission(null), status: "running" }}
      />,
    );
    expect(section()).toHaveTextContent(
      "Your marks appear here once your code has run.",
    );

    rerender(
      <AssessmentSummary
        submission={{ ...submission(null), status: "failed" }}
      />,
    );
    expect(section()).toHaveTextContent("because of a platform problem");
    expect(section()).not.toHaveTextContent("Not passed");
  });
});
