import type { FieldErrors, UseFormRegister } from "react-hook-form";
import { FieldHint, FormField } from "@/app/components/ui/label";
import { Input } from "@/app/components/ui/input";
import { localTimeZone } from "@/app/lib/format";
import type { ContestFormValues } from "@/app/lib/zod-schema";

interface ContestScheduleFieldsProps {
  register: UseFormRegister<ContestFormValues>;
  errors: FieldErrors<ContestFormValues>;
}

type TimeField =
  "registrationStartAt" | "registrationEndAt" | "startAt" | "endAt";

const TIMES: {
  name: TimeField;
  label: string;
  required?: boolean;
  hint?: string;
}[] = [
  { name: "startAt", label: "Starts", required: true },
  { name: "endAt", label: "Ends", required: true },
  {
    name: "registrationStartAt",
    label: "Registration opens",
    hint: "Empty: as soon as it's published.",
  },
  {
    name: "registrationEndAt",
    label: "Registration closes",
    hint: "Empty: when the contest ends.",
  },
];

/** When the contest runs, when learners can register, and each learner's time limit. */
export function ContestScheduleFields({
  register,
  errors,
}: ContestScheduleFieldsProps) {
  return (
    <fieldset className="space-y-4">
      <legend className="text-sm font-medium">Schedule</legend>
      <FieldHint>Times are in your time zone, {localTimeZone()}.</FieldHint>
      <div className="grid gap-4 sm:grid-cols-2">
        {TIMES.map(({ name, label, required, hint }) => (
          <FormField
            key={name}
            id={`contest-${name}`}
            label={label}
            required={required}
            optional={!required}
            hint={hint}
            error={errors[name]?.message}
          >
            <Input
              id={`contest-${name}`}
              type="datetime-local"
              aria-invalid={!!errors[name]}
              {...register(name)}
            />
          </FormField>
        ))}
        <FormField
          id="contest-duration"
          label="Time limit per learner (minutes)"
          optional
          hint="Counted from the start, or from registering if later. Empty: until the end."
          error={errors.durationMinutes?.message}
        >
          <Input
            id="contest-duration"
            inputMode="numeric"
            aria-invalid={!!errors.durationMinutes}
            {...register("durationMinutes")}
          />
        </FormField>
      </div>
    </fieldset>
  );
}
