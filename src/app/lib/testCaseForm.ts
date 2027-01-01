import type { TestCaseFormValues } from "@/app/lib/zod-schema";

const TEXT_OUTPUT: AssessmentType[] = ["output_match", "test_suite"];

export const TEST_TYPE_LABELS: Record<TestType, string> = {
  output: "Output",
  unit: "Unit (function call)",
  integration: "Integration",
  static: "Static check",
};

/** The test types the backend accepts under an assessment type. */
export function testTypesFor(type: AssessmentType): TestType[] {
  if (TEXT_OUTPUT.includes(type)) return ["output"];
  if (type === "function") return ["unit"];
  if (type === "static_analysis") return ["static"];
  return ["output", "unit", "integration", "static"];
}

/** Whether tests of this assessment type make a function call instead of reading output. */
export function callsFunction(type: AssessmentType) {
  return type === "function";
}

/** Whether tests of this assessment type must give the expected output. */
export function needsExpectedOutput(type: AssessmentType) {
  return TEXT_OUTPUT.includes(type);
}

const text = (n: number | null | undefined) => (n == null ? "" : String(n));
const json = (value: unknown) => JSON.stringify(value, null, 2) ?? "";

/** The form's starting values: the test's own, or a new enabled, visible test. */
export function testCaseFormValues(
  test: IManagedTestCase | undefined,
  profile: IAssessmentProfile,
): TestCaseFormValues {
  const comparison = test?.comparison ?? profile.comparison;
  return {
    title: test?.title ?? "",
    description: test?.description ?? "",
    testType: test?.testType ?? testTypesFor(profile.assessmentType)[0],
    input: test?.input ?? "",
    expectedOutput: test?.expectedOutput ?? "",
    functionName: test?.invocation?.functionName ?? "",
    argumentsJson: test?.invocation ? json(test.invocation.arguments) : "[]",
    expectedJson: test?.expectedResult ? json(test.expectedResult.value) : "",
    isHidden: test?.isHidden ?? false,
    isEnabled: test?.isEnabled ?? true,
    weight: text(test?.weight ?? 1),
    timeLimit: text(test?.timeLimit),
    memoryLimit: text(test?.memoryLimit),
    overrideComparison: !!test?.comparison,
    comparison: {
      mode: comparison.mode,
      caseSensitive: comparison.caseSensitive,
      numericTolerance: text(comparison.numericTolerance),
    },
  };
}

/**
 * The request body. Only the fields the assessment type uses are filled: the
 * backend refuses output fields on function tests and calls on output tests.
 */
export function testCaseBody(
  values: TestCaseFormValues,
  type: AssessmentType,
): TestCaseBody {
  const fn = callsFunction(type);
  return {
    title: values.title,
    description: values.description || null,
    testType: values.testType,
    input: fn ? null : values.input || null,
    expectedOutput: fn
      ? null
      : needsExpectedOutput(type)
        ? values.expectedOutput
        : values.expectedOutput || null,
    invocation: fn
      ? {
          functionName: values.functionName,
          arguments: JSON.parse(values.argumentsJson) as unknown[],
        }
      : null,
    expectedResult: fn
      ? { value: JSON.parse(values.expectedJson) as unknown }
      : null,
    comparison: values.overrideComparison
      ? {
          mode: values.comparison.mode,
          caseSensitive: values.comparison.caseSensitive,
          ...(values.comparison.numericTolerance !== "" && {
            numericTolerance: Number(values.comparison.numericTolerance),
          }),
        }
      : null,
    isHidden: values.isHidden,
    isEnabled: values.isEnabled,
    weight: Number(values.weight),
    timeLimit: values.timeLimit ? Number(values.timeLimit) : null,
    memoryLimit: values.memoryLimit ? Number(values.memoryLimit) : null,
  };
}
