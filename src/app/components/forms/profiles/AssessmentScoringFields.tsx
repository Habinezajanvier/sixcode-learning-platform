import type { FieldErrors, UseFormRegister } from "react-hook-form";
import { Checkbox } from "@/app/components/ui/checkbox";
import { Input } from "@/app/components/ui/input";
import { FormField } from "@/app/components/ui/label";
import { Select } from "@/app/components/ui/select";
import { GRADING_OPTIONS, ROUNDING_OPTIONS } from "@/app/lib/assessmentProfile";
import type { AssessmentProfileFormValues } from "@/app/lib/zod-schema";

interface AssessmentScoringFieldsProps {
  register: UseFormRegister<AssessmentProfileFormValues>;
  errors: FieldErrors<AssessmentProfileFormValues>;
}

/** How marks are awarded and what passes; each exercise sets its maximum marks. */
export function AssessmentScoringFields({
  register,
  errors,
}: AssessmentScoringFieldsProps) {
  return (
    <fieldset className="space-y-4">
      <legend className="text-sm font-medium">Scoring</legend>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          id="assessment-grading"
          label="Grading"
          error={errors.gradingStrategy?.message}
        >
          <Select
            id="assessment-grading"
            aria-invalid={!!errors.gradingStrategy}
            {...register("gradingStrategy")}
          >
            {GRADING_OPTIONS.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>
        </FormField>
        <FormField
          id="assessment-passing"
          label="Passing mark (%)"
          required
          hint="Of each exercise's maximum marks."
          error={errors.passingPercentage?.message}
        >
          <Input
            id="assessment-passing"
            inputMode="decimal"
            aria-invalid={!!errors.passingPercentage}
            {...register("passingPercentage")}
          />
        </FormField>
        <FormField id="assessment-precision" label="Score decimals">
          <Select id="assessment-precision" {...register("scorePrecision")}>
            <option value="0">Whole marks</option>
            <option value="1">1 decimal place</option>
            <option value="2">2 decimal places</option>
          </Select>
        </FormField>
        <FormField id="assessment-rounding" label="Round scores">
          <Select id="assessment-rounding" {...register("roundingMode")}>
            {ROUNDING_OPTIONS.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>
        </FormField>
      </div>
      <Checkbox
        label="Weighted test cases"
        description="Tests earn marks in proportion to their weight, instead of equally."
        {...register("weightedTestCases")}
      />
    </fieldset>
  );
}
