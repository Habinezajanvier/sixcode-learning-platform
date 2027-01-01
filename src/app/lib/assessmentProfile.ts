type Option<T extends string> = { value: T; label: string };

export const ASSESSMENT_TYPE_OPTIONS: Option<AssessmentType>[] = [
  { value: "output_match", label: "Output match" },
  { value: "test_suite", label: "Test suite" },
  { value: "function", label: "Function calls" },
  { value: "static_analysis", label: "Static analysis (graded by hand)" },
  { value: "custom", label: "Custom (graded by hand)" },
];

export const GRADING_OPTIONS: Option<GradingStrategy>[] = [
  { value: "partial", label: "Partial: marks for each test passed" },
  { value: "binary", label: "All or nothing" },
  { value: "manual", label: "Manual: a reviewer awards the marks" },
];

export const FEEDBACK_OPTIONS: Option<FeedbackVisibility>[] = [
  { value: "score_only", label: "Score only" },
  { value: "summary", label: "Which tests passed" },
  { value: "detailed", label: "Each visible test's details" },
];

export const COMPARISON_OPTIONS: Option<ComparisonMode>[] = [
  { value: "exact", label: "Exact text" },
  { value: "trimmed", label: "Text, ignoring surrounding whitespace" },
  { value: "whitespace_insensitive", label: "Text, ignoring all whitespace" },
  { value: "structural", label: "Structural: values, not text" },
];

export const ROUNDING_OPTIONS: Option<RoundingMode>[] = [
  { value: "half_up", label: "To the nearest" },
  { value: "down", label: "Down" },
  { value: "up", label: "Up" },
];

const TEXT_OUTPUT: AssessmentType[] = ["output_match", "test_suite"];
const AUTOMATED: AssessmentType[] = [...TEXT_OUTPUT, "function"];

/** The label of an option, or the raw value for one this build doesn't know. */
export function optionLabel<T extends string>(options: Option<T>[], value: T) {
  return options.find((o) => o.value === value)?.label ?? value;
}

/** The comparison modes the backend accepts for an assessment type. */
export function comparisonModesFor(type: AssessmentType): ComparisonMode[] {
  if (type === "function") return ["structural"];
  if (TEXT_OUTPUT.includes(type))
    return ["exact", "trimmed", "whitespace_insensitive"];
  return COMPARISON_OPTIONS.map((o) => o.value);
}

type Rules = Pick<
  AssessmentProfileBody,
  "assessmentType" | "gradingStrategy" | "requiresManualReview" | "comparison"
>;

/**
 * Why the backend would refuse these rules, keyed by the field to fix; mirrors its
 * checks so the form can say so before saving.
 */
export function rulesProblems(rules: Rules): Partial<Record<string, string>> {
  const problems: Partial<Record<string, string>> = {};
  const { mode, numericTolerance } = rules.comparison;
  if (!comparisonModesFor(rules.assessmentType).includes(mode)) {
    problems.comparisonMode =
      rules.assessmentType === "function"
        ? "Function assessments compare values structurally."
        : "Output assessments compare text.";
  }
  if (numericTolerance !== undefined && mode !== "structural") {
    problems.numericTolerance = "A tolerance needs the structural mode.";
  }
  if (!AUTOMATED.includes(rules.assessmentType)) {
    if (rules.gradingStrategy !== "manual") {
      problems.gradingStrategy =
        "This type has no automatic grader yet, so it's graded by hand.";
    }
  }
  if (rules.gradingStrategy === "manual" && !rules.requiresManualReview) {
    problems.requiresManualReview = "Manual grading needs a reviewer.";
  }
  return problems;
}

/** A profile's rules in one line: how it checks, how it grades, what learners see. */
export function assessmentProfileFacts(
  profile: Pick<
    IAssessmentProfileOption,
    | "assessmentType"
    | "gradingStrategy"
    | "passingPercentage"
    | "feedbackVisibility"
  >,
) {
  return [
    optionLabel(ASSESSMENT_TYPE_OPTIONS, profile.assessmentType),
    optionLabel(GRADING_OPTIONS, profile.gradingStrategy).split(":")[0],
    `passes at ${profile.passingPercentage}%`,
    `learners see: ${optionLabel(FEEDBACK_OPTIONS, profile.feedbackVisibility).toLowerCase()}`,
  ].join(" · ");
}

/** A comparison in words: "Exact text, case-sensitive". */
export function comparisonText(comparison: IComparisonConfig) {
  return [
    optionLabel(COMPARISON_OPTIONS, comparison.mode),
    comparison.caseSensitive ? "case-sensitive" : "ignoring case",
    comparison.numericTolerance !== undefined &&
      `numbers within ${comparison.numericTolerance}`,
  ]
    .filter(Boolean)
    .join(", ");
}
