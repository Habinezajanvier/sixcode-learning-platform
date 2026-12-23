import { Code2 } from "lucide-react";
import { Card } from "@/app/components/ui/card";
import { EmptyState } from "@/app/components/ui/empty-state";
import { ErrorState } from "@/app/components/ui/error-state";
import { Section } from "@/app/components/ui/section";
import { Skeleton } from "@/app/components/ui/skeleton";
import { useExerciseProgress } from "@/app/hooks/progress.hooks";
import { RecentExerciseRow } from "./RecentExerciseRow";

const SHOWN = 5;

const byLastAttempt = (a: IExerciseProgress, b: IExerciseProgress) =>
  (b.lastAttemptedAt ?? "").localeCompare(a.lastAttemptedAt ?? "");

export function RecentExercisesSection() {
  const { data, error, isPending, refetch } = useExerciseProgress();
  const recent = data ? [...data].sort(byLastAttempt).slice(0, SHOWN) : [];

  return (
    <Section title="Recently attempted exercises">
      {isPending ? (
        <Skeleton className="h-48 w-full rounded-xl" />
      ) : error ? (
        <ErrorState
          error={error}
          entity="list of exercises"
          onRetry={refetch}
          className="py-10"
        />
      ) : recent.length === 0 ? (
        <EmptyState
          icon={Code2}
          title="No exercises attempted yet"
          description="Exercises you submit will show up here with your best score."
          className="py-10"
        />
      ) : (
        <Card className="gap-0 overflow-hidden py-0">
          <ul className="divide-y divide-border">
            {recent.map((attempt) => (
              <RecentExerciseRow key={attempt.id} attempt={attempt} />
            ))}
          </ul>
        </Card>
      )}
    </Section>
  );
}
