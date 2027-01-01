const ASSESSMENT_TYPES: Record<AssessmentType, string> = {
  output_match: "Output match",
  function: "Function calls",
  test_suite: "Test suite",
  static_analysis: "Static analysis",
  custom: "Custom",
};

const GRADING: Record<GradingStrategy, string> = {
  binary: "All or nothing",
  partial: "Marks per test",
  manual: "Reviewed by hand",
};

const FEEDBACK: Record<FeedbackVisibility, string> = {
  score_only: "learners see their score only",
  summary: "learners see which tests passed",
  detailed: "learners see each test's details",
};

/** An assessment profile in one line: how it checks, how it grades, what learners see. */
export function assessmentProfileFacts(profile: IAssessmentProfileOption) {
  return [
    ASSESSMENT_TYPES[profile.assessmentType] ?? profile.assessmentType,
    GRADING[profile.gradingStrategy] ?? profile.gradingStrategy,
    `passes at ${profile.passingPercentage}%`,
    FEEDBACK[profile.feedbackVisibility] ?? profile.feedbackVisibility,
  ].join(" · ");
}
