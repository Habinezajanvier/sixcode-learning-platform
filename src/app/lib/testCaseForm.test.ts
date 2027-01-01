import { describe, expect, it } from "vitest";
import { testCaseBody, testCaseFormValues, testTypesFor } from "./testCaseForm";
import { testCaseSchema } from "./zod-schema";

const profile = (over: Partial<IAssessmentProfile> = {}) =>
  ({
    assessmentType: "output_match",
    gradingStrategy: "partial",
    requiresManualReview: false,
    weightedTestCases: false,
    comparison: { mode: "trimmed", caseSensitive: true },
    maxTestCases: 3,
    ...over,
  }) as IAssessmentProfile;

const paths = (r: { error?: { issues: { path: PropertyKey[] }[] } }) =>
  r.error?.issues.map((i) => i.path.join(".")) ?? [];

describe("test case form", () => {
  it("offers the test types the backend accepts", () => {
    expect(testTypesFor("test_suite")).toEqual(["output"]);
    expect(testTypesFor("function")).toEqual(["unit"]);
    expect(testTypesFor("custom")).toHaveLength(4);
  });

  it("sends output fields for output tests and a call for function tests", () => {
    const output = profile();
    const values = {
      ...testCaseFormValues(undefined, output),
      title: "Adds",
      input: "1 2",
      expectedOutput: "3",
    };
    expect(testCaseBody(values, "output_match")).toMatchObject({
      testType: "output",
      input: "1 2",
      expectedOutput: "3",
      invocation: null,
      expectedResult: null,
      comparison: null,
      isHidden: false,
      isEnabled: true,
      weight: 1,
    });

    const fn = profile({
      assessmentType: "function",
      comparison: { mode: "structural", caseSensitive: true },
    });
    const call = {
      ...testCaseFormValues(undefined, fn),
      title: "Adds",
      input: "ignored",
      functionName: "add",
      argumentsJson: "[1, 2]",
      expectedJson: "3",
    };
    expect(testCaseSchema(fn, []).safeParse(call).success).toBe(true);
    expect(testCaseBody(call, "function")).toMatchObject({
      testType: "unit",
      input: null,
      expectedOutput: null,
      invocation: { functionName: "add", arguments: [1, 2] },
      expectedResult: { value: 3 },
    });
  });

  it("round-trips a stored function test", () => {
    const fn = profile({ assessmentType: "function" });
    const values = testCaseFormValues(
      {
        title: "t",
        testType: "unit",
        invocation: { functionName: "f", arguments: ["a", { b: 1 }] },
        expectedResult: { value: null },
        comparison: { mode: "structural", caseSensitive: false },
        weight: 2,
      } as IManagedTestCase,
      fn,
    );
    expect(testCaseBody(values, "function")).toMatchObject({
      invocation: { functionName: "f", arguments: ["a", { b: 1 }] },
      expectedResult: { value: null },
      comparison: { mode: "structural", caseSensitive: false },
      weight: 2,
    });
  });

  it("checks calls, comparison, weighting and the enabled count", () => {
    const fn = profile({ assessmentType: "function" });
    const base = { ...testCaseFormValues(undefined, fn), title: "t" };
    expect(
      paths(
        testCaseSchema(fn, []).safeParse({
          ...base,
          functionName: "1bad",
          argumentsJson: "{}",
          expectedJson: "not json",
        }),
      ),
    ).toEqual(["functionName", "argumentsJson", "expectedJson"]);

    const output = profile();
    const text = { ...testCaseFormValues(undefined, output), title: "t" };
    expect(
      paths(
        testCaseSchema(output, []).safeParse({
          ...text,
          overrideComparison: true,
          comparison: {
            mode: "structural",
            caseSensitive: true,
            numericTolerance: "",
          },
        }),
      ),
    ).toEqual(["comparison.mode"]);

    const weighted = profile({ weightedTestCases: true });
    expect(
      paths(
        testCaseSchema(weighted, [{ isEnabled: true, weight: 0 }]).safeParse({
          ...text,
          weight: "0",
        }),
      ),
    ).toEqual(["weight"]);

    const full = Array.from({ length: 3 }, () => ({
      isEnabled: true,
      weight: 1,
    }));
    expect(paths(testCaseSchema(output, full).safeParse(text))).toEqual([
      "isEnabled",
    ]);
    expect(
      testCaseSchema(output, full).safeParse({ ...text, isEnabled: false })
        .success,
    ).toBe(true);
  });
});
