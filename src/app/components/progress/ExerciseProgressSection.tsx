import { DataTable } from "@/app/components/ui/data-table";
import { ErrorState } from "@/app/components/ui/error-state";
import { Section } from "@/app/components/ui/section";
import { Skeleton } from "@/app/components/ui/skeleton";
import { useExerciseProgress } from "@/app/hooks/progress.hooks";
import { exerciseProgressColumns } from "./exerciseProgressColumns";

const byLastAttempt = (a: IExerciseProgress, b: IExerciseProgress) =>
  (b.lastAttemptedAt ?? "").localeCompare(a.lastAttemptedAt ?? "");

export function ExerciseProgressSection() {
  const { data, error, isPending, refetch } = useExerciseProgress();

  return (
    <Section
      title="Exercises"
      description="Every exercise you've submitted, with your best score so far."
    >
      {isPending ? (
        <Skeleton className="h-48 w-full rounded-xl" />
      ) : error ? (
        <ErrorState
          error={error}
          entity="exercise progress"
          onRetry={refetch}
        />
      ) : (
        <DataTable
          columns={exerciseProgressColumns}
          data={[...data].sort(byLastAttempt)}
          emptyTitle="No exercises attempted yet"
          emptyDescription="Submit a solution to any exercise and it will show up here."
        />
      )}
    </Section>
  );
}
