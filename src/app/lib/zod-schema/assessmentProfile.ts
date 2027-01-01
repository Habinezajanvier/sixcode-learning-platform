import { z } from "zod";
import { rulesProblems } from "@/app/lib/assessmentProfile";

const PATHS: Record<string, (string | number)[]> = {
  comparisonMode: ["comparison", "mode"],
  numericTolerance: ["comparison", "numericTolerance"],
  gradingStrategy: ["gradingStrategy"],
  requiresManualReview: ["requiresManualReview"],
};

const percentage = z
  .string()
  .trim()
  .refine((v) => /^\d+(\.\d{1,2})?$/.test(v) && Number(v) <= 100, {
    message: "Enter a percentage from 0 to 100, with at most 2 decimals.",
  });

const comparison = z.object({
  mode: z.enum(["exact", "trimmed", "whitespace_insensitive", "structural"]),
  caseSensitive: z.boolean(),
  numericTolerance: z
    .string()
    .trim()
    .refine((v) => v === "" || (/^\d*\.?\d+$/.test(v) && Number(v) >= 0), {
      message: "Enter a number of at least 0, or leave it empty.",
    }),
});

const toleranceOf = (value: string) => (value ? Number(value) : undefined);

/** Reports the backend's cross-field rules on the fields to fix. */
function addRuleIssues(
  ctx: z.RefinementCtx,
  rules: Parameters<typeof rulesProblems>[0],
) {
  for (const [key, message] of Object.entries(rulesProblems(rules))) {
    ctx.addIssue({ code: "custom", path: PATHS[key], message: message! });
  }
}

/** An assessment profile's rules, checked as the backend checks them. */
export const assessmentProfileSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "Give it a name.")
      .max(255, "Names are at most 255 characters."),
    assessmentType: z.enum([
      "output_match",
      "function",
      "test_suite",
      "static_analysis",
      "custom",
    ]),
    gradingStrategy: z.enum(["binary", "partial", "manual"]),
    passingPercentage: percentage,
    weightedTestCases: z.boolean(),
    scorePrecision: z.enum(["0", "1", "2"]),
    roundingMode: z.enum(["half_up", "down", "up"]),
    stopOnFirstFailure: z.boolean(),
    feedbackVisibility: z.enum(["score_only", "summary", "detailed"]),
    requiresManualReview: z.boolean(),
    comparison,
    maxTestCases: z
      .string()
      .trim()
      .refine((v) => /^\d+$/.test(v) && Number(v) >= 1 && Number(v) <= 1000, {
        message: "Enter a whole number from 1 to 1000.",
      }),
  })
  .superRefine((values, ctx) =>
    addRuleIssues(ctx, {
      ...values,
      comparison: {
        ...values.comparison,
        numericTolerance: toleranceOf(values.comparison.numericTolerance),
      },
    }),
  );
export type AssessmentProfileFormValues = z.infer<
  typeof assessmentProfileSchema
>;

/**
 * An exercise's overrides; "" keeps the profile's value. The rules are checked on
 * the profile's settings with the overrides applied, as the backend checks them.
 */
export const assessmentOverridesSchema = (profile: IAssessmentProfile) =>
  z
    .object({
      gradingStrategy: z.enum(["", "binary", "partial", "manual"]),
      passingPercentage: z.union([z.literal(""), percentage]),
      stopOnFirstFailure: z.enum(["", "true", "false"]),
      feedbackVisibility: z.enum(["", "score_only", "summary", "detailed"]),
      requiresManualReview: z.enum(["", "true", "false"]),
      overrideComparison: z.boolean(),
      comparison,
    })
    .superRefine((values, ctx) =>
      addRuleIssues(ctx, {
        assessmentType: profile.assessmentType,
        gradingStrategy: values.gradingStrategy || profile.gradingStrategy,
        requiresManualReview: values.requiresManualReview
          ? values.requiresManualReview === "true"
          : profile.requiresManualReview,
        comparison: values.overrideComparison
          ? {
              ...values.comparison,
              numericTolerance: toleranceOf(values.comparison.numericTolerance),
            }
          : profile.comparison,
      }),
    );
export type AssessmentOverridesFormValues = z.infer<
  ReturnType<typeof assessmentOverridesSchema>
>;
