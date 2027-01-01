import type { FieldErrors, UseFormRegister } from "react-hook-form";
import { FormField } from "@/app/components/ui/label";
import { Input } from "@/app/components/ui/input";
import { Select } from "@/app/components/ui/select";
import {
  CONTEST_VISIBILITY_OPTIONS,
  LATE_POLICY_OPTIONS,
  LEADERBOARD_OPTIONS,
  SCORING_OPTIONS,
} from "@/app/lib/contestForm";
import type { ContestFormValues } from "@/app/lib/zod-schema";

interface ContestRulesFieldsProps {
  register: UseFormRegister<ContestFormValues>;
  errors: FieldErrors<ContestFormValues>;
  paths: Pick<ILearningPath, "id" | "title">[];
}

type Choice = keyof Pick<
  ContestFormValues,
  | "visibility"
  | "lateSubmissionPolicy"
  | "leaderboardVisibility"
  | "scoringStrategy"
>;

/** Who may take part, how submissions count, and who sees the standings. */
export function ContestRulesFields({
  register,
  errors,
  paths,
}: ContestRulesFieldsProps) {
  const choice = (
    name: Choice,
    label: string,
    options: { value: string; label: string }[],
    hint?: string,
  ) => (
    <FormField id={`contest-${name}`} label={label} hint={hint}>
      <Select id={`contest-${name}`} {...register(name)}>
        {options.map(({ value, label }) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </Select>
    </FormField>
  );
  const count = (
    name: "maxParticipants" | "submissionLimit",
    label: string,
    hint: string,
  ) => (
    <FormField
      id={`contest-${name}`}
      label={label}
      optional
      hint={hint}
      error={errors[name]?.message}
    >
      <Input
        id={`contest-${name}`}
        inputMode="numeric"
        aria-invalid={!!errors[name]}
        {...register(name)}
      />
    </FormField>
  );

  return (
    <>
      <fieldset className="space-y-4">
        <legend className="text-sm font-medium">Participation</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          {choice("visibility", "Visibility", CONTEST_VISIBILITY_OPTIONS)}
          <FormField
            id="contest-learningPathId"
            label="Eligibility"
            hint="The backend checks enrollment again when learners register."
          >
            <Select id="contest-learningPathId" {...register("learningPathId")}>
              <option value="">Every learner</option>
              {paths.map((path) => (
                <option key={path.id} value={path.id}>
                  Learners enrolled in {path.title}
                </option>
              ))}
            </Select>
          </FormField>
          {count("maxParticipants", "Most participants", "Empty: no limit.")}
          {count(
            "submissionLimit",
            "Submissions per exercise",
            "Empty: no limit. Failed or cancelled ones don't count.",
          )}
          {choice(
            "lateSubmissionPolicy",
            "After a learner's time is up",
            LATE_POLICY_OPTIONS,
          )}
        </div>
      </fieldset>
      <fieldset className="space-y-4">
        <legend className="text-sm font-medium">Scoring and leaderboard</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          {choice(
            "scoringStrategy",
            "Scoring",
            SCORING_OPTIONS,
            "The server scores and ranks; each exercise's marks and weight are set below.",
          )}
          {choice("leaderboardVisibility", "Leaderboard", LEADERBOARD_OPTIONS)}
        </div>
      </fieldset>
    </>
  );
}
