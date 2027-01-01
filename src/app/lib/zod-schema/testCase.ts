import { z } from "zod";
import { rulesProblems } from "@/app/lib/assessmentProfile";
import { callsFunction, testTypesFor } from "@/app/lib/testCaseForm";

const IDENTIFIER = /^[A-Za-z_$][\w$]*(\.[A-Za-z_$][\w$]*)*$/;

const wholeOrEmpty = (message: string) =>
  z
    .string()
    .trim()
    .refine((v) => v === "" || (/^\d+$/.test(v) && Number(v) >= 1), {
      message,
    });

const parses = (value: string) => {
  try {
    return { ok: true as const, value: JSON.parse(value) as unknown };
  } catch {
    return { ok: false as const };
  }
};

/**
 * A test case, checked as the backend checks it against its profile. `others` are
 * the profile's other test cases, for the weighting and enabled-count rules.
 */
export const testCaseSchema = (
  profile: IAssessmentProfile,
  others: Pick<IManagedTestCase, "isEnabled" | "weight">[],
) =>
  z
    .object({
      title: z
        .string()
        .trim()
        .min(1, "Give it a title.")
        .max(255, "Titles are at most 255 characters."),
      description: z.string().trim(),
      testType: z.enum(["unit", "integration", "output", "static"]),
      input: z.string(),
      expectedOutput: z.string(),
      functionName: z.string().trim(),
      argumentsJson: z.string(),
      expectedJson: z.string(),
      isHidden: z.boolean(),
      isEnabled: z.boolean(),
      weight: z
        .string()
        .trim()
        .refine((v) => /^\d+(\.\d{1,2})?$/.test(v), {
          message: "Enter a number of at least 0, with at most 2 decimals.",
        }),
      timeLimit: wholeOrEmpty("Enter whole milliseconds, at least 1."),
      memoryLimit: wholeOrEmpty("Enter whole megabytes, at least 1."),
      overrideComparison: z.boolean(),
      comparison: z.object({
        mode: z.enum([
          "exact",
          "trimmed",
          "whitespace_insensitive",
          "structural",
        ]),
        caseSensitive: z.boolean(),
        numericTolerance: z
          .string()
          .trim()
          .refine(
            (v) => v === "" || (/^\d*\.?\d+$/.test(v) && Number(v) >= 0),
            { message: "Enter a number of at least 0, or leave it empty." },
          ),
      }),
    })
    .superRefine((values, ctx) => {
      const issue = (path: string[], message: string) =>
        ctx.addIssue({ code: "custom", path, message });

      if (!testTypesFor(profile.assessmentType).includes(values.testType)) {
        issue(["testType"], "This test type doesn't suit the profile.");
      }
      if (callsFunction(profile.assessmentType)) {
        if (!IDENTIFIER.test(values.functionName)) {
          issue(["functionName"], "Enter a function name, such as add.");
        }
        const args = parses(values.argumentsJson);
        if (!args.ok || !Array.isArray(args.value)) {
          issue(["argumentsJson"], "Enter a JSON list, such as [1, 2].");
        } else if (args.value.length > 50) {
          issue(["argumentsJson"], "A call takes at most 50 arguments.");
        }
        if (!values.expectedJson.trim() || !parses(values.expectedJson).ok) {
          issue(["expectedJson"], 'Enter a JSON value, such as 3 or "text".');
        }
      }
      if (values.overrideComparison) {
        const problems = rulesProblems({
          ...profile,
          comparison: {
            ...values.comparison,
            numericTolerance: values.comparison.numericTolerance
              ? Number(values.comparison.numericTolerance)
              : undefined,
          },
        });
        if (problems.comparisonMode) {
          issue(["comparison", "mode"], problems.comparisonMode);
        }
        if (problems.numericTolerance) {
          issue(["comparison", "numericTolerance"], problems.numericTolerance);
        }
      }
      const enabled = [
        ...others.filter((t) => t.isEnabled).map((t) => Number(t.weight)),
        ...(values.isEnabled ? [Number(values.weight)] : []),
      ];
      if (
        profile.weightedTestCases &&
        enabled.length &&
        enabled.every((w) => w <= 0)
      ) {
        issue(
          ["weight"],
          "This profile is weighted: at least one enabled test needs a weight above 0.",
        );
      }
      if (values.isEnabled && enabled.length > profile.maxTestCases) {
        issue(
          ["isEnabled"],
          `This profile allows at most ${profile.maxTestCases} enabled test cases.`,
        );
      }
    });
export type TestCaseFormValues = z.infer<ReturnType<typeof testCaseSchema>>;
