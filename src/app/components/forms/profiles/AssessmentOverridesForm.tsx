import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormActions } from "@/app/components/forms/content/FormActions";
import { Checkbox } from "@/app/components/ui/checkbox";
import { Input } from "@/app/components/ui/input";
import { FormField } from "@/app/components/ui/label";
import { Select } from "@/app/components/ui/select";
import { overridesFormValues } from "@/app/lib/assessmentForm";
import {
  FEEDBACK_OPTIONS,
  GRADING_OPTIONS,
  comparisonText,
  optionLabel,
} from "@/app/lib/assessmentProfile";
import {
  assessmentOverridesSchema,
  type AssessmentOverridesFormValues,
} from "@/app/lib/zod-schema";
import { ComparisonFields } from "./ComparisonFields";

interface AssessmentOverridesFormProps {
  profile: IAssessmentProfile;
  overrides: AssessmentOverrides;
  isPending: boolean;
  onSubmit: (values: AssessmentOverridesFormValues) => void;
}

const yesNo = (value: boolean) => (value ? "yes" : "no");

/** Changes to the profile's rules for one exercise; each field can keep the profile's. */
export function AssessmentOverridesForm({
  profile,
  overrides,
  isPending,
  onSubmit,
}: AssessmentOverridesFormProps) {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<AssessmentOverridesFormValues>({
    resolver: zodResolver(assessmentOverridesSchema(profile)),
    defaultValues: overridesFormValues(overrides, profile),
  });
  const comparing = useWatch({ control, name: "overrideComparison" });
  const keep = (value: string) => `Profile's: ${value}`;
  const select = (
    name: keyof Pick<
      AssessmentOverridesFormValues,
      | "gradingStrategy"
      | "feedbackVisibility"
      | "stopOnFirstFailure"
      | "requiresManualReview"
    >,
    label: string,
    inherited: string,
    options: { value: string; label: string }[],
  ) => (
    <FormField
      id={`override-${name}`}
      label={label}
      error={errors[name]?.message}
    >
      <Select
        id={`override-${name}`}
        aria-invalid={!!errors[name]}
        {...register(name)}
      >
        <option value="">{keep(inherited)}</option>
        {options.map(({ value, label }) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </Select>
    </FormField>
  );
  const flags = [
    { value: "true", label: "Yes" },
    { value: "false", label: "No" },
  ];

  return (
    <form
      noValidate
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col gap-4"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        {select(
          "gradingStrategy",
          "Grading",
          optionLabel(GRADING_OPTIONS, profile.gradingStrategy).split(":")[0],
          GRADING_OPTIONS,
        )}
        <FormField
          id="override-passing"
          label="Passing mark (%)"
          hint={`Leave empty to keep the profile's ${profile.passingPercentage}%.`}
          error={errors.passingPercentage?.message}
        >
          <Input
            id="override-passing"
            inputMode="decimal"
            aria-invalid={!!errors.passingPercentage}
            {...register("passingPercentage")}
          />
        </FormField>
        {select(
          "feedbackVisibility",
          "Learners see",
          optionLabel(FEEDBACK_OPTIONS, profile.feedbackVisibility),
          FEEDBACK_OPTIONS,
        )}
        {select(
          "stopOnFirstFailure",
          "Stop on first failure",
          yesNo(profile.stopOnFirstFailure),
          flags,
        )}
        {select(
          "requiresManualReview",
          "Manual review",
          yesNo(profile.requiresManualReview),
          flags,
        )}
      </div>
      <Checkbox
        label="Compare output differently"
        description={`The profile compares as: ${comparisonText(profile.comparison)}.`}
        {...register("overrideComparison")}
      />
      {comparing && (
        <ComparisonFields
          idPrefix="override"
          register={register}
          errors={errors}
          assessmentType={profile.assessmentType}
        />
      )}
      <FormActions submitLabel="Save overrides" isPending={isPending} />
    </form>
  );
}
