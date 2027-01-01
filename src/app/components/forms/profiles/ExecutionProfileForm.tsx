import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormActions } from "@/app/components/forms/content/FormActions";
import { Input } from "@/app/components/ui/input";
import { FormField } from "@/app/components/ui/label";
import { Select } from "@/app/components/ui/select";
import {
  EXECUTION_MODE_OPTIONS,
  RUNTIME_OPTIONS,
  executionProfileFormValues,
} from "@/app/lib/executionProfile";
import {
  executionProfileSchema,
  type ExecutionProfileFormValues,
} from "@/app/lib/zod-schema";
import { ExecutionLimitsFields } from "./ExecutionLimitsFields";

interface ExecutionProfileFormProps {
  profile?: IExecutionProfile;
  submitLabel: string;
  isPending: boolean;
  onSubmit: (values: ExecutionProfileFormValues) => void;
  onCancel: () => void;
}

export function ExecutionProfileForm({
  profile,
  submitLabel,
  isPending,
  onSubmit,
  onCancel,
}: ExecutionProfileFormProps) {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<ExecutionProfileFormValues>({
    resolver: zodResolver(executionProfileSchema),
    defaultValues: executionProfileFormValues(profile),
  });
  const runtime = useWatch({ control, name: "runtimeType" });
  const field = (
    name: "name" | "language" | "languageVersion" | "entryPoint",
    label: string,
    extra: { required?: boolean; hint?: string; placeholder?: string } = {},
  ) => (
    <FormField
      id={`profile-${name}`}
      label={label}
      required={extra.required}
      optional={!extra.required}
      hint={extra.hint}
      error={errors[name]?.message}
    >
      <Input
        id={`profile-${name}`}
        placeholder={extra.placeholder}
        aria-invalid={!!errors[name]}
        {...register(name)}
      />
    </FormField>
  );

  return (
    <form
      noValidate
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col gap-5"
    >
      {field("name", "Name", { required: true, placeholder: "Python 3.12" })}
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          id="profile-runtime"
          label="Runs on"
          hint="Only server profiles can be submitted and assessed."
        >
          <Select id="profile-runtime" {...register("runtimeType")}>
            {RUNTIME_OPTIONS.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>
        </FormField>
        <FormField id="profile-mode" label="Execution mode">
          <Select id="profile-mode" {...register("executionMode")}>
            {EXECUTION_MODE_OPTIONS.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>
        </FormField>
        {field("language", "Language", {
          required: true,
          placeholder: "python",
        })}
        {field("languageVersion", "Version", { placeholder: "3.12" })}
        {runtime === "container" && (
          <FormField
            id="profile-providerLanguageKey"
            label="Provider language id"
            required
            hint="The language's id on Judge0, such as 71."
            error={errors.providerLanguageKey?.message}
          >
            <Input
              id="profile-providerLanguageKey"
              aria-invalid={!!errors.providerLanguageKey}
              {...register("providerLanguageKey")}
            />
          </FormField>
        )}
        {field("entryPoint", "Entry point", {
          hint: "The file a run starts from, such as main.py.",
        })}
      </div>
      <ExecutionLimitsFields register={register} errors={errors} />
      <FormActions
        submitLabel={submitLabel}
        isPending={isPending}
        onCancel={onCancel}
      />
    </form>
  );
}
