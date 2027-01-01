import type { FieldErrors, UseFormRegister } from "react-hook-form";
import { Checkbox } from "@/app/components/ui/checkbox";
import { Input } from "@/app/components/ui/input";
import { FieldHint, FormField } from "@/app/components/ui/label";
import { comparisonText } from "@/app/lib/assessmentProfile";
import type { TestCaseFormValues } from "@/app/lib/zod-schema";

interface TestCaseRulesFieldsProps {
  register: UseFormRegister<TestCaseFormValues>;
  errors: FieldErrors<TestCaseFormValues>;
  profile: IAssessmentProfile;
}

/** A test's weight, limits, and whether it is hidden, enabled or compared its own way. */
export function TestCaseRulesFields({
  register,
  errors,
  profile,
}: TestCaseRulesFieldsProps) {
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-3">
        <FormField
          id="test-weight"
          label="Weight"
          hint={
            profile.weightedTestCases
              ? "Marks are shared out by weight."
              : "This profile marks tests equally; weight counts once weighting is on."
          }
          error={errors.weight?.message}
        >
          <Input
            id="test-weight"
            inputMode="decimal"
            aria-invalid={!!errors.weight}
            {...register("weight")}
          />
        </FormField>
        <FormField
          id="test-time-limit"
          label="Time limit (ms)"
          optional
          error={errors.timeLimit?.message}
        >
          <Input
            id="test-time-limit"
            inputMode="numeric"
            {...register("timeLimit")}
          />
        </FormField>
        <FormField
          id="test-memory-limit"
          label="Memory limit (MB)"
          optional
          error={errors.memoryLimit?.message}
        >
          <Input
            id="test-memory-limit"
            inputMode="numeric"
            {...register("memoryLimit")}
          />
        </FormField>
      </div>
      <div className="space-y-2">
        <Checkbox
          label="Hidden"
          description="Learners never see its input, call or expected result, only whether it passed."
          {...register("isHidden")}
        />
        <Checkbox
          label="Enabled"
          description="Only enabled tests grade submissions."
          aria-invalid={!!errors.isEnabled}
          {...register("isEnabled")}
        />
        {errors.isEnabled && (
          <FieldHint variant="error">{errors.isEnabled.message}</FieldHint>
        )}
        <Checkbox
          label="Compare differently"
          description={`The profile compares as: ${comparisonText(profile.comparison)}.`}
          {...register("overrideComparison")}
        />
      </div>
    </>
  );
}
