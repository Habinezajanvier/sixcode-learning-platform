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

const submission = (overrides: Partial<ISubmissionDetail> = {}) =>
  ({
    status: "rejected",
    assessment: assessment(),
    ...overrides,
  }) as ISubmissionDetail;

const section = () => screen.getByRole("region", { name: "Assessment" });

describe("AssessmentSummary", () => {
  it("shows the marks, outcome, strategy, tests, time and feedback as given", () => {
    render(<AssessmentSummary submission={submission()} />);

    expect(within(section()).getByText("Not passed")).toBeInTheDocument();
    expect(section()).toHaveTextContent("6/10 (60%)");
    expect(section()).toHaveTextContent("Marks for each test that passes.");
    expect(section()).toHaveTextContent("3 of 5 tests passed · 2 failed");
    expect(within(section()).getByText("2 minutes ago")).toHaveAttribute(
      "datetime",
    );
    expect(screen.getByRole("note", { name: "Feedback" })).toHaveTextContent(
      "Handle the empty list. Then try again.",
    );
  });

  it("never recomputes the percentage", () => {
    render(
      <AssessmentSummary
        submission={submission({ assessment: assessment({ percentage: 55 }) })}
      />,
    );
    expect(section()).toHaveTextContent("6/10 (55%)");
  });

  it("waits for a reviewer without showing marks", () => {
    render(
      <AssessmentSummary
        submission={submission({
          status: "awaiting_review",
          assessment: assessment({
            status: "awaiting_review",
            gradingStrategy: "manual",
            score: null,
            percentage: null,
            passed: null,
            feedback: null,
            tests: undefined,
            message: "Your submission is waiting for a reviewer",
          }),
        })}
      />,
    );
    expect(within(section()).getByText("Awaiting review")).toBeInTheDocument();
    expect(section()).toHaveTextContent("Not available yet");
    expect(section()).toHaveTextContent("Marked by a reviewer.");
    expect(section()).toHaveTextContent(
      "Your submission is waiting for a reviewer",
    );
    expect(section()).not.toHaveTextContent("Not passed");
  });

  it("explains a missing assessment by the submission's state", () => {
    const { rerender } = render(
      <AssessmentSummary
        submission={submission({ status: "running", assessment: null })}
      />,
    );
    expect(section()).toHaveTextContent(
      "Your marks appear here once your code has run.",
    );

    rerender(
      <AssessmentSummary
        submission={submission({ status: "failed", assessment: null })}
      />,
    );
    expect(section()).toHaveTextContent("because of a platform problem");
    expect(section()).not.toHaveTextContent("Not passed");
  });
});
