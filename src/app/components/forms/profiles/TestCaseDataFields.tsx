import type { FieldErrors, UseFormRegister } from "react-hook-form";
import { Input } from "@/app/components/ui/input";
import { FormField } from "@/app/components/ui/label";
import { Textarea } from "@/app/components/ui/textarea";
import { callsFunction, needsExpectedOutput } from "@/app/lib/testCaseForm";
import type { TestCaseFormValues } from "@/app/lib/zod-schema";

interface TestCaseDataFieldsProps {
  register: UseFormRegister<TestCaseFormValues>;
  errors: FieldErrors<TestCaseFormValues>;
  assessmentType: AssessmentType;
}

/** What a test gives the code and expects back: input and output, or a function call. */
export function TestCaseDataFields({
  register,
  errors,
  assessmentType,
}: TestCaseDataFieldsProps) {
  if (callsFunction(assessmentType)) {
    return (
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          id="test-function"
          label="Function"
          required
          hint="The function the test calls, such as add or Calculator.add."
          error={errors.functionName?.message}
        >
          <Input
            id="test-function"
            className="font-mono"
            aria-invalid={!!errors.functionName}
            {...register("functionName")}
          />
        </FormField>
        <FormField
          id="test-arguments"
          label="Arguments (JSON list)"
          required
          error={errors.argumentsJson?.message}
        >
          <Textarea
            id="test-arguments"
            rows={3}
            className="font-mono"
            aria-invalid={!!errors.argumentsJson}
            {...register("argumentsJson")}
          />
        </FormField>
        <FormField
          id="test-expected-value"
          label="Expected result (JSON)"
          required
          hint='A JSON value, such as 3, "text" or [1, 2].'
          error={errors.expectedJson?.message}
        >
          <Textarea
            id="test-expected-value"
            rows={3}
            className="font-mono"
            aria-invalid={!!errors.expectedJson}
            {...register("expectedJson")}
          />
        </FormField>
      </div>
    );
  }
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <FormField
        id="test-input"
        label="Input"
        optional
        hint="Given to the program on standard input."
      >
        <Textarea
          id="test-input"
          rows={5}
          className="font-mono"
          {...register("input")}
        />
      </FormField>
      <FormField
        id="test-expected-output"
        label="Expected output"
        required={needsExpectedOutput(assessmentType)}
        optional={!needsExpectedOutput(assessmentType)}
        hint="What the program should print. Empty means it prints nothing."
      >
        <Textarea
          id="test-expected-output"
          rows={5}
          className="font-mono"
          {...register("expectedOutput")}
        />
      </FormField>
    </div>
  );
}
