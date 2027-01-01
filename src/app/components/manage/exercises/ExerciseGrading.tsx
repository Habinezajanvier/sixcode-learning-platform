import { useState } from "react";
import { Alert } from "@/app/components/ui/alert";
import { Button } from "@/app/components/ui/button";
import { FormField } from "@/app/components/ui/label";
import { Select } from "@/app/components/ui/select";
import { Spinner } from "@/app/components/ui/spinner";
import { Typography } from "@/app/components/ui/typography";
import { useUpdateContent } from "@/app/hooks/content.hooks";
import { useAssessmentProfiles } from "@/app/hooks/exerciseAuthoring.hooks";
import { assessmentProfileFacts } from "@/app/lib/profiles";
import { AssessmentVersion } from "./AssessmentVersion";

/** The assessment profile that grades the exercise's submissions. */
export function ExerciseGrading({ exercise }: { exercise: IManagedExercise }) {
  const profiles = useAssessmentProfiles();
  const update = useUpdateContent("exercises");
  const [choice, setChoice] = useState(exercise.assessmentProfileId ?? "");
  const chosen = profiles.data?.find((p) => p.id === choice);
  const changed = choice !== (exercise.assessmentProfileId ?? "");

  if (profiles.isError) {
    return (
      <Alert
        variant="error"
        title="The assessment profiles couldn't be loaded"
        action={
          <Button
            size="sm"
            variant="neutral"
            onClick={() => void profiles.refetch()}
          >
            Try again
          </Button>
        }
      />
    );
  }

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        update.mutate({
          id: exercise.id,
          body: { assessmentProfileId: choice || null },
        });
      }}
    >
      <FormField
        id="exercise-assessment-profile"
        label="Assessment profile"
        hint="Decides how submissions are checked and marked. Browser-only languages are checked with Run and never submitted."
      >
        <Select
          id="exercise-assessment-profile"
          value={choice}
          disabled={!profiles.data}
          onChange={(e) => setChoice(e.target.value)}
        >
          <option value="">Not assessed</option>
          {profiles.data?.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </Select>
      </FormField>
      {chosen && (
        <div className="space-y-1 rounded-xl border p-3">
          <Typography variant="label" as="h3">
            {chosen.name}
          </Typography>
          <Typography variant="small" className="text-muted-foreground">
            {assessmentProfileFacts(chosen)}
          </Typography>
          <AssessmentVersion profileId={chosen.id} />
        </div>
      )}
      <div className="flex justify-end">
        <Button
          type="submit"
          variant="ink"
          disabled={!changed || update.isPending}
          aria-busy={update.isPending}
        >
          {update.isPending && <Spinner decorative className="text-current" />}
          Save grading
        </Button>
      </div>
    </form>
  );
}
