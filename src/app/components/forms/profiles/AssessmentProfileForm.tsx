import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormActions } from "@/app/components/forms/content/FormActions";
import { Checkbox } from "@/app/components/ui/checkbox";
import { FieldHint, FormField } from "@/app/components/ui/label";
import { Input } from "@/app/components/ui/input";
import { Select } from "@/app/components/ui/select";
import { assessmentProfileFormValues } from "@/app/lib/assessmentForm";
import {
  ASSESSMENT_TYPE_OPTIONS,
  FEEDBACK_OPTIONS,
} from "@/app/lib/assessmentProfile";
import {
  assessmentProfileSchema,
  type AssessmentProfileFormValues,
} from "@/app/lib/zod-schema";
import { AssessmentScoringFields } from "./AssessmentScoringFields";
import { ComparisonFields } from "./ComparisonFields";

interface AssessmentProfileFormProps {
  profile?: IAssessmentProfile;
  submitLabel: string;
  isPending: boolean;
  onSubmit: (values: AssessmentProfileFormValues) => void;
  onCancel: () => void;
}

export function AssessmentProfileForm({
  profile,
  submitLabel,
  isPending,
  onSubmit,
  onCancel,
}: AssessmentProfileFormProps) {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<AssessmentProfileFormValues>({
    resolver: zodResolver(assessmentProfileSchema),
    defaultValues: assessmentProfileFormValues(profile),
  });
  const type = useWatch({ control, name: "assessmentType" });

  return (
    <form
      noValidate
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col gap-5"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          id="assessment-name"
          label="Name"
          required
          error={errors.name?.message}
        >
          <Input
            id="assessment-name"
            aria-invalid={!!errors.name}
            {...register("name")}
          />
        </FormField>
        <FormField id="assessment-type" label="Assessment type">
          <Select id="assessment-type" {...register("assessmentType")}>
            {ASSESSMENT_TYPE_OPTIONS.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>
        </FormField>
      </div>
      <AssessmentScoringFields register={register} errors={errors} />
      <fieldset className="space-y-4">
        <legend className="text-sm font-medium">Running the tests</legend>
        <ComparisonFields
          idPrefix="assessment"
          register={register}
          errors={errors}
          assessmentType={type}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            id="assessment-max-tests"
            label="Most enabled test cases"
            required
            error={errors.maxTestCases?.message}
          >
            <Input
              id="assessment-max-tests"
              inputMode="numeric"
              aria-invalid={!!errors.maxTestCases}
              {...register("maxTestCases")}
            />
          </FormField>
        </div>
        <Checkbox
          label="Stop on first failure"
          description="Tests after the first one that fails are skipped."
          {...register("stopOnFirstFailure")}
        />
      </fieldset>
      <fieldset className="space-y-4">
        <legend className="text-sm font-medium">Feedback and review</legend>
        <FormField
          id="assessment-feedback"
          label="Learners see"
          hint="Hidden tests never show their details, whatever is chosen."
        >
          <Select id="assessment-feedback" {...register("feedbackVisibility")}>
            {FEEDBACK_OPTIONS.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>
        </FormField>
        <div className="space-y-1">
          <Checkbox
            label="Requires manual review"
            description="A reviewer checks each submission; manual grading needs this."
            aria-invalid={!!errors.requiresManualReview}
            {...register("requiresManualReview")}
          />
          {errors.requiresManualReview && (
            <FieldHint variant="error">
              {errors.requiresManualReview.message}
            </FieldHint>
          )}
        </div>
      </fieldset>
      <FormActions
        submitLabel={submitLabel}
        isPending={isPending}
        onCancel={onCancel}
      />
    </form>
  );
}
