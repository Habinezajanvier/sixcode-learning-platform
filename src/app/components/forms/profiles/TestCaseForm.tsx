import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormActions } from "@/app/components/forms/content/FormActions";
import { FormField } from "@/app/components/ui/label";
import { Input } from "@/app/components/ui/input";
import { Select } from "@/app/components/ui/select";
import { Textarea } from "@/app/components/ui/textarea";
import {
  TEST_TYPE_LABELS,
  testCaseFormValues,
  testTypesFor,
} from "@/app/lib/testCaseForm";
import { testCaseSchema, type TestCaseFormValues } from "@/app/lib/zod-schema";
import { ComparisonFields } from "./ComparisonFields";
import { TestCaseRulesFields } from "./TestCaseRulesFields";
import { TestCaseDataFields } from "./TestCaseDataFields";

interface TestCaseFormProps {
  profile: IAssessmentProfile;
  /** Absent when adding a test. */
  test?: IManagedTestCase;
  /** The profile's other tests, for its weighting and enabled-count rules. */
  others: IManagedTestCase[];
  isPending: boolean;
  onSubmit: (values: TestCaseFormValues) => void;
  onCancel: () => void;
}

export function TestCaseForm({
  profile,
  test,
  others,
  isPending,
  onSubmit,
  onCancel,
}: TestCaseFormProps) {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<TestCaseFormValues>({
    resolver: zodResolver(testCaseSchema(profile, others)),
    defaultValues: testCaseFormValues(test, profile),
  });
  const comparing = useWatch({ control, name: "overrideComparison" });
  const types = testTypesFor(profile.assessmentType);

  return (
    <form
      noValidate
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col gap-5"
    >
      <div className="grid gap-4 sm:grid-cols-[2fr_1fr]">
        <FormField
          id="test-title"
          label="Title"
          required
          error={errors.title?.message}
        >
          <Input
            id="test-title"
            aria-invalid={!!errors.title}
            {...register("title")}
          />
        </FormField>
        <FormField
          id="test-type"
          label="Test type"
          error={errors.testType?.message}
        >
          <Select id="test-type" {...register("testType")}>
            {types.map((type) => (
              <option key={type} value={type}>
                {TEST_TYPE_LABELS[type]}
              </option>
            ))}
          </Select>
        </FormField>
      </div>
      <FormField id="test-description" label="Description" optional>
        <Textarea id="test-description" rows={2} {...register("description")} />
      </FormField>
      <TestCaseDataFields
        register={register}
        errors={errors}
        assessmentType={profile.assessmentType}
      />
      <TestCaseRulesFields
        register={register}
        errors={errors}
        profile={profile}
      />
      {comparing && (
        <ComparisonFields
          idPrefix="test"
          register={register}
          errors={errors}
          assessmentType={profile.assessmentType}
        />
      )}
      <FormActions
        submitLabel={test ? "Save test" : "Add test"}
        isPending={isPending}
        onCancel={onCancel}
      />
    </form>
  );
}
