import type { FieldErrors, UseFormRegister } from "react-hook-form";
import { Input } from "@/app/components/ui/input";
import { FormField } from "@/app/components/ui/label";
import type { ExecutionProfileFormValues } from "@/app/lib/zod-schema";

type LimitName = keyof Pick<
  ExecutionProfileFormValues,
  | "timeLimit"
  | "timeout"
  | "memoryLimit"
  | "cpuLimit"
  | "maxOutputSize"
  | "maxSourceSize"
  | "maxRetries"
>;

const LIMITS: { name: LimitName; label: string; hint: string }[] = [
  {
    name: "timeLimit",
    label: "Time limit (ms)",
    hint: "CPU time a run may use. Exercises may set their own.",
  },
  {
    name: "timeout",
    label: "Timeout (ms)",
    hint: "Wall-clock time before a run is stopped.",
  },
  {
    name: "memoryLimit",
    label: "Memory limit (MB)",
    hint: "Exercises may set their own.",
  },
  { name: "cpuLimit", label: "CPU (millicores)", hint: "1000 is one core." },
  { name: "maxOutputSize", label: "Largest output (bytes)", hint: "" },
  { name: "maxSourceSize", label: "Largest source (bytes)", hint: "" },
  {
    name: "maxRetries",
    label: "Retries",
    hint: "Times a run is retried after the provider fails, 0 to 10.",
  },
];

interface ExecutionLimitsFieldsProps {
  register: UseFormRegister<ExecutionProfileFormValues>;
  errors: FieldErrors<ExecutionProfileFormValues>;
}

/** The resources a run may use; the provider may cap them further when saved. */
export function ExecutionLimitsFields({
  register,
  errors,
}: ExecutionLimitsFieldsProps) {
  return (
    <fieldset className="space-y-3">
      <legend className="text-sm font-medium">Limits</legend>
      <div className="grid gap-4 sm:grid-cols-2">
        {LIMITS.map(({ name, label, hint }) => (
          <FormField
            key={name}
            id={`profile-${name}`}
            label={label}
            required
            hint={hint || undefined}
            error={errors[name]?.message}
          >
            <Input
              id={`profile-${name}`}
              inputMode="numeric"
              aria-invalid={!!errors[name]}
              {...register(name)}
            />
          </FormField>
        ))}
      </div>
    </fieldset>
  );
}
