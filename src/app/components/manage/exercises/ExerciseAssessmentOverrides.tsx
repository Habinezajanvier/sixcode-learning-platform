import { AssessmentOverridesForm } from "@/app/components/forms/profiles/AssessmentOverridesForm";
import { AssessmentRulesList } from "@/app/components/profiles/AssessmentRulesList";
import { ErrorState } from "@/app/components/ui/error-state";
import { Skeleton } from "@/app/components/ui/skeleton";
import { Typography } from "@/app/components/ui/typography";
import { useUpdateContent } from "@/app/hooks/content.hooks";
import {
  useAssessmentProfile,
  useExerciseAssessment,
} from "@/app/hooks/profiles.hooks";
import { overridesBody } from "@/app/lib/assessmentForm";

/** The exercise's changes to its profile's rules, beside the rules they resolve to. */
export function ExerciseAssessmentOverrides({
  exercise,
  profileId,
}: {
  exercise: IManagedExercise;
  profileId: string;
}) {
  const assessment = useExerciseAssessment(exercise.id);
  const profile = useAssessmentProfile(profileId);
  const update = useUpdateContent("exercises");

  const error = assessment.error ?? profile.error;
  if (error) {
    return (
      <ErrorState
        error={error}
        entity="grading settings"
        onRetry={() => {
          void assessment.refetch();
          void profile.refetch();
        }}
      />
    );
  }
  if (!assessment.data || !profile.data) {
    return <Skeleton className="h-64 rounded-xl" />;
  }
  const { overrides, settings } = assessment.data;

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section className="space-y-3">
        <Typography variant="label" as="h3">
          Overrides for this exercise
        </Typography>
        <AssessmentOverridesForm
          // Starts again from what the backend stored, once a save lands.
          key={JSON.stringify(overrides)}
          profile={profile.data}
          overrides={overrides}
          isPending={update.isPending}
          onSubmit={(values) =>
            update.mutate({
              id: exercise.id,
              body: { assessmentOverrides: overridesBody(values, overrides) },
            })
          }
        />
      </section>
      {settings && (
        <section className="space-y-3 rounded-xl border p-4">
          <Typography variant="label" as="h3">
            Grading rules in effect
          </Typography>
          <AssessmentRulesList
            rules={settings}
            extra={[["Maximum marks", String(settings.maxScore)]]}
          />
        </section>
      )}
    </div>
  );
}
