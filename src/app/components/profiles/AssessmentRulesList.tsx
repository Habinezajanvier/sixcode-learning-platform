import {
  ASSESSMENT_TYPE_OPTIONS,
  FEEDBACK_OPTIONS,
  GRADING_OPTIONS,
  ROUNDING_OPTIONS,
  comparisonText,
  optionLabel,
} from "@/app/lib/assessmentProfile";

const yesNo = (value: boolean) => (value ? "Yes" : "No");

/** Rules as label and value pairs, for a profile or an exercise's resolved settings. */
export function AssessmentRulesList({
  rules,
  extra = [],
}: {
  rules: Omit<AssessmentProfileBody, "name" | "maxTestCases">;
  /** Rows shown first, such as the exercise's maximum marks. */
  extra?: [string, string][];
}) {
  const rows: [string, string][] = [
    ...extra,
    ["Type", optionLabel(ASSESSMENT_TYPE_OPTIONS, rules.assessmentType)],
    ["Grading", optionLabel(GRADING_OPTIONS, rules.gradingStrategy)],
    ["Passing mark", `${rules.passingPercentage}%`],
    ["Weighted tests", yesNo(rules.weightedTestCases)],
    [
      "Scores",
      `${rules.scorePrecision} decimal${rules.scorePrecision === 1 ? "" : "s"}, rounded ${optionLabel(ROUNDING_OPTIONS, rules.roundingMode).toLowerCase()}`,
    ],
    ["Comparison", comparisonText(rules.comparison)],
    ["Stop on first failure", yesNo(rules.stopOnFirstFailure)],
    ["Learners see", optionLabel(FEEDBACK_OPTIONS, rules.feedbackVisibility)],
    ["Manual review", yesNo(rules.requiresManualReview)],
  ];
  return (
    <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
      {rows.map(([label, value]) => (
        <div key={label} className="contents">
          <dt className="text-muted-foreground">{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}
