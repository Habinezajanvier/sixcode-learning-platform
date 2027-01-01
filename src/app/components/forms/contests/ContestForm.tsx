import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormActions } from "@/app/components/forms/content/FormActions";
import { MarkdownField } from "@/app/components/forms/content/MarkdownField";
import { TitleDescriptionFields } from "@/app/components/forms/content/TitleDescriptionFields";
import { contestFormValues } from "@/app/lib/contestForm";
import { contestSchema, type ContestFormValues } from "@/app/lib/zod-schema";
import { ContestRulesFields } from "./ContestRulesFields";
import { ContestScheduleFields } from "./ContestScheduleFields";

interface ContestFormProps {
  contest?: IManagedContest;
  paths: Pick<ILearningPath, "id" | "title">[];
  submitLabel: string;
  isPending: boolean;
  /** Past the draft stage the backend refuses changes, so the form only shows them. */
  readOnly?: boolean;
  onSubmit: (values: ContestFormValues) => void;
  onCancel: (dirty: boolean) => void;
}

export function ContestForm({
  contest,
  paths,
  submitLabel,
  isPending,
  readOnly,
  onSubmit,
  onCancel,
}: ContestFormProps) {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isDirty },
  } = useForm<ContestFormValues>({
    resolver: zodResolver(contestSchema),
    defaultValues: contestFormValues(contest),
  });
  const instructions = useWatch({ control, name: "instructions" });

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)}>
      <fieldset disabled={readOnly} className="flex flex-col gap-6">
        <legend className="sr-only">Contest settings</legend>
        <TitleDescriptionFields
          idPrefix="contest"
          register={register}
          errors={errors}
        />
        <MarkdownField
          id="contest-instructions"
          label="Instructions"
          value={instructions}
          registration={register("instructions")}
        />
        <ContestScheduleFields register={register} errors={errors} />
        <ContestRulesFields register={register} errors={errors} paths={paths} />
        {!readOnly && (
          <FormActions
            submitLabel={submitLabel}
            isPending={isPending}
            onCancel={() => onCancel(isDirty)}
          />
        )}
      </fieldset>
    </form>
  );
}
