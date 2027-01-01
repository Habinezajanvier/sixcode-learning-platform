import type {
  AssessmentOverridesFormValues,
  AssessmentProfileFormValues,
} from "@/app/lib/zod-schema";

const comparisonValues = (comparison: IComparisonConfig) => ({
  mode: comparison.mode,
  caseSensitive: comparison.caseSensitive,
  numericTolerance:
    comparison.numericTolerance === undefined
      ? ""
      : String(comparison.numericTolerance),
});

const comparisonBody = (
  values: AssessmentProfileFormValues["comparison"],
): IComparisonConfig => ({
  mode: values.mode,
  caseSensitive: values.caseSensitive,
  ...(values.numericTolerance !== "" && {
    numericTolerance: Number(values.numericTolerance),
  }),
});

/** The profile form's starting values: the profile's own, or the backend's defaults. */
export function assessmentProfileFormValues(
  profile?: IAssessmentProfile,
): AssessmentProfileFormValues {
  return {
    name: profile?.name ?? "",
    assessmentType: profile?.assessmentType ?? "output_match",
    gradingStrategy: profile?.gradingStrategy ?? "partial",
    passingPercentage: String(profile?.passingPercentage ?? 100),
    weightedTestCases: profile?.weightedTestCases ?? false,
    scorePrecision: String(
      profile?.scorePrecision ?? 2,
    ) as AssessmentProfileFormValues["scorePrecision"],
    roundingMode: profile?.roundingMode ?? "half_up",
    stopOnFirstFailure: profile?.stopOnFirstFailure ?? false,
    feedbackVisibility: profile?.feedbackVisibility ?? "summary",
    requiresManualReview: profile?.requiresManualReview ?? false,
    comparison: comparisonValues(
      profile?.comparison ?? { mode: "trimmed", caseSensitive: true },
    ),
    maxTestCases: String(profile?.maxTestCases ?? 100),
  };
}

/** The request body for a profile's managed rules. */
export function assessmentProfileBody(
  values: AssessmentProfileFormValues,
): AssessmentProfileBody {
  return {
    name: values.name,
    assessmentType: values.assessmentType,
    gradingStrategy: values.gradingStrategy,
    passingPercentage: Number(values.passingPercentage),
    weightedTestCases: values.weightedTestCases,
    scorePrecision: Number(values.scorePrecision),
    roundingMode: values.roundingMode,
    stopOnFirstFailure: values.stopOnFirstFailure,
    feedbackVisibility: values.feedbackVisibility,
    requiresManualReview: values.requiresManualReview,
    comparison: comparisonBody(values.comparison),
    maxTestCases: Number(values.maxTestCases),
  };
}

const flag = (value: boolean | undefined) =>
  value === undefined ? "" : value ? "true" : "false";

/** The overrides form's values: "" wherever the profile's value is kept. */
export function overridesFormValues(
  overrides: AssessmentOverrides,
  profile: IAssessmentProfile,
): AssessmentOverridesFormValues {
  return {
    gradingStrategy: overrides.gradingStrategy ?? "",
    passingPercentage:
      overrides.passingPercentage === undefined
        ? ""
        : String(overrides.passingPercentage),
    stopOnFirstFailure: flag(overrides.stopOnFirstFailure),
    feedbackVisibility: overrides.feedbackVisibility ?? "",
    requiresManualReview: flag(overrides.requiresManualReview),
    overrideComparison: overrides.comparison !== undefined,
    comparison: comparisonValues(overrides.comparison ?? profile.comparison),
  };
}

/**
 * The overrides to store. The backend replaces them whole, so keys this screen
 * doesn't manage (such as a timeout) are carried over from `stored`.
 */
export function overridesBody(
  values: AssessmentOverridesFormValues,
  stored: AssessmentOverrides,
): AssessmentOverrides {
  const managed: AssessmentOverrides = {
    gradingStrategy: values.gradingStrategy || undefined,
    passingPercentage:
      values.passingPercentage === ""
        ? undefined
        : Number(values.passingPercentage),
    stopOnFirstFailure: values.stopOnFirstFailure
      ? values.stopOnFirstFailure === "true"
      : undefined,
    feedbackVisibility: values.feedbackVisibility || undefined,
    requiresManualReview: values.requiresManualReview
      ? values.requiresManualReview === "true"
      : undefined,
    comparison: values.overrideComparison
      ? comparisonBody(values.comparison)
      : undefined,
  };
  const next: Record<string, unknown> = { ...stored };
  for (const [key, value] of Object.entries(managed)) {
    if (value === undefined) delete next[key];
    else next[key] = value;
  }
  return next as AssessmentOverrides;
}
