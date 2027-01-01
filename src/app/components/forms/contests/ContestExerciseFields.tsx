import type { FieldErrors, UseFormRegister } from "react-hook-form";
import { Input } from "@/app/components/ui/input";
import { FormField } from "@/app/components/ui/label";
import type { ContestExerciseFormValues } from "@/app/lib/zod-schema";

interface ContestExerciseFieldsProps {
  register: UseFormRegister<ContestExerciseFormValues>;
  errors: FieldErrors<ContestExerciseFormValues>;
}

/** An exercise's marks in the contest and the weight of those marks in the total. */
export function ContestExerciseFields({
  register,
  errors,
}: ContestExerciseFieldsProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <FormField
        id="contest-exercise-marks"
        label="Marks"
        required
        hint="A submission's score is scaled to these marks."
        error={errors.maximumScore?.message}
      >
        <Input
          id="contest-exercise-marks"
          inputMode="decimal"
          aria-invalid={!!errors.maximumScore}
          {...register("maximumScore")}
        />
      </FormField>
      <FormField
        id="contest-exercise-weight"
        label="Weight"
        required
        hint="Multiplies the marks in the total; 1 counts them as they are."
        error={errors.scoringWeight?.message}
      >
        <Input
          id="contest-exercise-weight"
          inputMode="decimal"
          aria-invalid={!!errors.scoringWeight}
          {...register("scoringWeight")}
        />
      </FormField>
    </div>
  );
}
