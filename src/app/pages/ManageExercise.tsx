import { useParams, useSearchParams } from "react-router";
import { ExerciseEditor } from "@/app/components/manage/exercises/ExerciseEditor";
import { NewExercise } from "@/app/components/manage/exercises/NewExercise";
import { ErrorState } from "@/app/components/ui/error-state";
import { PageSkeleton } from "@/app/components/ui/page-skeleton";
import { useManagedExercise } from "@/app/hooks/exerciseAuthoring.hooks";
import { isUuid, notFound } from "@/app/lib/ids";

/** Writes a new exercise (`exercises/new?module=…`) or edits one. */
export function ManageExercise() {
  const { exerciseId } = useParams();
  const [search] = useSearchParams();
  const creating = !exerciseId;
  const moduleId = (creating && search.get("module")) || undefined;
  const exercise = useManagedExercise(exerciseId);

  if (creating) {
    return isUuid(moduleId) ? (
      <NewExercise moduleId={moduleId!} />
    ) : (
      <ErrorState error={notFound("Module")} entity="module" />
    );
  }
  const error = isUuid(exerciseId) ? exercise.error : notFound("Exercise");
  if (error) {
    return (
      <ErrorState
        error={error}
        entity="exercise"
        onRetry={() => void exercise.refetch()}
      />
    );
  }
  if (!exercise.data) return <PageSkeleton />;
  return <ExerciseEditor key={exercise.data.id} exercise={exercise.data} />;
}
