import {
  useFieldArray,
  type Control,
  type FieldErrors,
  type UseFormRegister,
} from "react-hook-form";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/app/components/ui/button";
import { FieldHint, FormField } from "@/app/components/ui/label";
import { Textarea } from "@/app/components/ui/textarea";
import { Typography } from "@/app/components/ui/typography";
import type { ExerciseFormValues } from "@/app/lib/zod-schema";

const MAX_SAMPLES = 20;

interface SamplesFieldProps {
  control: Control<ExerciseFormValues>;
  register: UseFormRegister<ExerciseFormValues>;
  errors: FieldErrors<ExerciseFormValues>;
}

/** Worked examples learners read with the instructions; they are not tests. */
export function SamplesField({ control, register, errors }: SamplesFieldProps) {
  const { fields, append, remove } = useFieldArray({
    control,
    name: "samples",
  });

  return (
    <fieldset className="space-y-3">
      <legend className="text-sm font-medium">Sample inputs and outputs</legend>
      <FieldHint>
        Shown to learners as examples. Tests that grade submissions are set
        separately.
      </FieldHint>
      {fields.map((field, index) => {
        const id = `exercise-sample-${index}`;
        const err = errors.samples?.[index];
        return (
          <div key={field.id} className="space-y-3 rounded-xl border p-3">
            <div className="flex items-center justify-between">
              <Typography variant="label" as="h4">
                Sample {index + 1}
              </Typography>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={`Remove sample ${index + 1}`}
                onClick={() => remove(index)}
              >
                <Trash2 aria-hidden />
              </Button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <FormField
                id={`${id}-input`}
                label="Input"
                error={err?.input?.message}
              >
                <Textarea
                  id={`${id}-input`}
                  rows={3}
                  className="font-mono"
                  {...register(`samples.${index}.input`)}
                />
              </FormField>
              <FormField
                id={`${id}-output`}
                label="Output"
                error={err?.output?.message}
              >
                <Textarea
                  id={`${id}-output`}
                  rows={3}
                  className="font-mono"
                  {...register(`samples.${index}.output`)}
                />
              </FormField>
            </div>
            <FormField
              id={`${id}-explanation`}
              label="Explanation"
              optional
              error={err?.explanation?.message}
            >
              <Textarea
                id={`${id}-explanation`}
                rows={2}
                {...register(`samples.${index}.explanation`)}
              />
            </FormField>
          </div>
        );
      })}
      {errors.samples?.message && (
        <FieldHint variant="error">{errors.samples.message}</FieldHint>
      )}
      <Button
        type="button"
        variant="neutral"
        size="sm"
        disabled={fields.length >= MAX_SAMPLES}
        onClick={() => append({ input: "", output: "", explanation: "" })}
      >
        <Plus aria-hidden />
        Add sample
      </Button>
    </fieldset>
  );
}
