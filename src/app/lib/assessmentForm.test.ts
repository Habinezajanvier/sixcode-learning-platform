import { describe, expect, it } from "vitest";
import {
  assessmentProfileBody,
  assessmentProfileFormValues,
  overridesBody,
  overridesFormValues,
} from "./assessmentForm";
import { comparisonModesFor, rulesProblems } from "./assessmentProfile";
import {
  assessmentOverridesSchema,
  assessmentProfileSchema,
} from "./zod-schema";

const profile = {
  id: "p1",
  name: "Stdout",
  assessmentType: "output_match",
  gradingStrategy: "partial",
  passingPercentage: 60,
  weightedTestCases: false,
  scorePrecision: 2,
  roundingMode: "half_up",
  stopOnFirstFailure: false,
  feedbackVisibility: "summary",
  requiresManualReview: false,
  comparison: { mode: "trimmed", caseSensitive: true },
  maxTestCases: 100,
} as IAssessmentProfile;

const paths = (result: { error?: { issues: { path: PropertyKey[] }[] } }) =>
  result.error?.issues.map((i) => i.path.join(".")) ?? [];

describe("assessment rules", () => {
  it("matches comparison modes to the assessment type", () => {
    expect(comparisonModesFor("function")).toEqual(["structural"]);
    expect(comparisonModesFor("output_match")).not.toContain("structural");
    expect(comparisonModesFor("custom")).toHaveLength(4);
  });

  it("reports what the backend would refuse, on the field to fix", () => {
    const base = {
      assessmentType: "output_match" as AssessmentType,
      gradingStrategy: "partial" as GradingStrategy,
      requiresManualReview: false,
      comparison: { mode: "exact" as ComparisonMode, caseSensitive: true },
    };
    expect(rulesProblems(base)).toEqual({});
    expect(
      Object.keys(
        rulesProblems({
          ...base,
          comparison: { mode: "structural", caseSensitive: true },
        }),
      ),
    ).toEqual(["comparisonMode"]);
    expect(
      Object.keys(
        rulesProblems({
          ...base,
          comparison: {
            mode: "exact",
            caseSensitive: true,
            numericTolerance: 1,
          },
        }),
      ),
    ).toEqual(["numericTolerance"]);
    expect(
      Object.keys(rulesProblems({ ...base, assessmentType: "custom" })),
    ).toEqual(["gradingStrategy"]);
    expect(
      Object.keys(rulesProblems({ ...base, gradingStrategy: "manual" })),
    ).toEqual(["requiresManualReview"]);
  });
});

describe("profile form", () => {
  it("round-trips a profile, leaving out an empty tolerance", () => {
    const values = assessmentProfileFormValues(profile);
    expect(assessmentProfileSchema.safeParse(values).success).toBe(true);
    expect(assessmentProfileBody(values)).toEqual({
      name: "Stdout",
      assessmentType: "output_match",
      gradingStrategy: "partial",
      passingPercentage: 60,
      weightedTestCases: false,
      scorePrecision: 2,
      roundingMode: "half_up",
      stopOnFirstFailure: false,
      feedbackVisibility: "summary",
      requiresManualReview: false,
      comparison: { mode: "trimmed", caseSensitive: true },
      maxTestCases: 100,
    });
  });

  it("checks ranges and the cross-field rules", () => {
    const values = assessmentProfileFormValues(profile);
    expect(
      paths(
        assessmentProfileSchema.safeParse({
          ...values,
          passingPercentage: "100.5",
          maxTestCases: "1001",
          assessmentType: "function",
        }),
      ),
    ).toEqual(["passingPercentage", "maxTestCases", "comparison.mode"]);
  });
});

describe("overrides form", () => {
  it("keeps the profile's value wherever nothing is overridden", () => {
    expect(overridesFormValues({}, profile)).toMatchObject({
      gradingStrategy: "",
      passingPercentage: "",
      stopOnFirstFailure: "",
      overrideComparison: false,
      comparison: { mode: "trimmed" },
    });
  });

  it("stores only overridden keys, keeping ones this screen doesn't manage", () => {
    const stored = {
      passingPercentage: 50,
      feedbackVisibility: "detailed",
      timeout: 9000,
    } as AssessmentOverrides;
    const values = {
      ...overridesFormValues(stored, profile),
      passingPercentage: "80",
      feedbackVisibility: "" as const,
      stopOnFirstFailure: "true" as const,
    };
    expect(overridesBody(values, stored)).toEqual({
      passingPercentage: 80,
      stopOnFirstFailure: true,
      timeout: 9000,
    });
  });

  it("checks the profile's rules with the overrides applied", () => {
    const schema = assessmentOverridesSchema(profile);
    const values = overridesFormValues({}, profile);
    expect(
      paths(schema.safeParse({ ...values, gradingStrategy: "manual" })),
    ).toEqual(["requiresManualReview"]);
    expect(
      schema.safeParse({
        ...values,
        gradingStrategy: "manual",
        requiresManualReview: "true",
      }).success,
    ).toBe(true);
  });
});
