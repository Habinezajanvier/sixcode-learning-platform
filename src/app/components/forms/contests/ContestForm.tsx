import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormActions } from "@/app/components/forms/content/FormActions";
import { MarkdownField } from "@/app/components/forms/content/MarkdownField";
import { Input } from "@/app/components/ui/input";
import { FormField } from "@/app/components/ui/label";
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
  const [description, instructions] = useWatch({
    control,
    name: ["description", "instructions"],
  });

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)}>
      <fieldset
        disabled={readOnly}
        className="grid min-w-0 gap-x-10 gap-y-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:grid-rows-[auto_1fr]"
      >
        <legend className="sr-only">Contest settings</legend>
        <div className="flex min-w-0 flex-col gap-6 **:data-[slot=label]:text-base **:data-[slot=label]:font-semibold">
          <FormField
            id="contest-title"
            label="Title"
            required
            error={errors.title?.message}
          >
            <Input
              id="contest-title"
              aria-invalid={!!errors.title}
              {...register("title")}
            />
          </FormField>
          <MarkdownField
            id="contest-description"
            label="Description"
            optional
            placeholder="What the contest is about…"
            tall
            value={description}
            registration={register("description")}
          />
          <MarkdownField
            id="contest-instructions"
            label="Instructions"
            optional
            placeholder="The rules, and what learners should know before they start…"
            value={instructions}
            registration={register("instructions")}
          />
        </div>
        <div className="min-w-0 space-y-6 max-lg:border-t max-lg:pt-6 lg:row-span-2">
          <ContestScheduleFields register={register} errors={errors} />
          <ContestRulesFields
            register={register}
            errors={errors}
            paths={paths}
          />
        </div>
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
