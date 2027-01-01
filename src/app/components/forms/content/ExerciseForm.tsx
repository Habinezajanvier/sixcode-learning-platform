import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormField } from "@/app/components/ui/label";
import { Textarea } from "@/app/components/ui/textarea";
import { exerciseFormValues } from "@/app/lib/exerciseForm";
import { exerciseSchema, type ExerciseFormValues } from "@/app/lib/zod-schema";
import { ExerciseSettingsFields } from "./ExerciseSettingsFields";
import { FormActions } from "./FormActions";
import { MarkdownField } from "./MarkdownField";
import { SamplesField } from "./SamplesField";
import { TitleDescriptionFields } from "./TitleDescriptionFields";

interface ExerciseFormProps {
  exercise?: IManagedExercise;
  lessons: Pick<ILessonSummary, "id" | "title">[];
  submitLabel: string;
  isPending: boolean;
  onSubmit: (values: ExerciseFormValues) => void;
  /** Told whether there are unsaved changes, so they can be confirmed first. */
  onCancel: (dirty: boolean) => void;
}

export function ExerciseForm({
  exercise,
  lessons,
  submitLabel,
  isPending,
  onSubmit,
  onCancel,
}: ExerciseFormProps) {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isDirty },
  } = useForm<ExerciseFormValues>({
    resolver: zodResolver(exerciseSchema),
    defaultValues: exerciseFormValues(exercise),
  });
  const instructions = useWatch({ control, name: "instructions" });

  return (
    <form
      noValidate
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col gap-5"
    >
      <TitleDescriptionFields
        idPrefix="exercise"
        register={register}
        errors={errors}
      />
      <MarkdownField
        id="exercise-instructions"
        label="Instructions"
        value={instructions}
        registration={register("instructions")}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField id="exercise-input" label="Input format" optional>
          <Textarea
            id="exercise-input"
            rows={3}
            {...register("inputDescription")}
          />
        </FormField>
        <FormField id="exercise-output" label="Output format" optional>
          <Textarea
            id="exercise-output"
            rows={3}
            {...register("outputDescription")}
          />
        </FormField>
      </div>
      <ExerciseSettingsFields
        register={register}
        errors={errors}
        lessons={lessons}
        withStatus={!exercise}
      />
      <SamplesField control={control} register={register} errors={errors} />
      <FormActions
        submitLabel={submitLabel}
        isPending={isPending}
        onCancel={() => onCancel(isDirty)}
      />
    </form>
  );
}
