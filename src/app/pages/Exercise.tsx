import { useParams } from "react-router";
import { ExerciseIde } from "@/app/components/ide/ExerciseIde";
import { LoadError } from "@/app/components/learning/LoadError";
import { Skeleton } from "@/app/components/ui/skeleton";
import { useExercise } from "@/app/hooks/learning.hooks";
import { isUuid, notFound } from "@/app/lib/ids";

export function Exercise() {
  const { exerciseId } = useParams();
  const { data: exercise, error, isPending, refetch } = useExercise(exerciseId);

  if (!isUuid(exerciseId) || error) {
    return (
      <div className="m-auto w-full max-w-xl p-6">
        <LoadError
          error={error ?? notFound("Exercise")}
          entity="exercise"
          onRetry={refetch}
        />
      </div>
    );
  }

  if (isPending) {
    return (
      <div
        className="flex flex-1 flex-col"
        aria-busy="true"
        aria-label="Loading"
      >
        <Skeleton className="h-14 rounded-none" />
        <div className="grid flex-1 gap-px lg:grid-cols-[26rem_1fr]">
          <Skeleton className="hidden rounded-none opacity-60 lg:block" />
          <Skeleton className="rounded-none opacity-40" />
        </div>
      </div>
    );
  }

  return <ExerciseIde key={exercise.id} exercise={exercise} />;
}
