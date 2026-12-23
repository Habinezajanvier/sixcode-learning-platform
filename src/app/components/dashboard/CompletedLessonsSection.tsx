import { BookOpenCheck } from "lucide-react";
import { Card } from "@/app/components/ui/card";
import { EmptyState } from "@/app/components/ui/empty-state";
import { ErrorState } from "@/app/components/ui/error-state";
import { Section } from "@/app/components/ui/section";
import { Skeleton } from "@/app/components/ui/skeleton";
import { useLessonProgress } from "@/app/hooks/progress.hooks";
import { pluralize } from "@/app/lib/learning";
import { CompletedLessonRow } from "./CompletedLessonRow";

const SHOWN = 5;

export function CompletedLessonsSection() {
  const { data, error, isPending, refetch } = useLessonProgress();
  const completed = (data ?? [])
    .filter((row) => row.status === "completed")
    .sort((a, b) => (b.completedAt ?? "").localeCompare(a.completedAt ?? ""));

  return (
    <Section
      title="Completed lessons"
      description={
        completed.length > 0
          ? `${pluralize(completed.length, "lesson")} completed — your latest below.`
          : undefined
      }
    >
      {isPending ? (
        <Skeleton className="h-48 w-full rounded-xl" />
      ) : error ? (
        <ErrorState
          error={error}
          entity="list of lessons"
          onRetry={refetch}
          className="py-10"
        />
      ) : completed.length === 0 ? (
        <EmptyState
          icon={BookOpenCheck}
          title="No lessons completed yet"
          description="Mark a lesson complete when you finish it and it will appear here."
          className="py-10"
        />
      ) : (
        <Card className="gap-0 overflow-hidden py-0">
          <ul className="divide-y divide-border">
            {completed.slice(0, SHOWN).map((row) => (
              <CompletedLessonRow key={row.id} row={row} />
            ))}
          </ul>
        </Card>
      )}
    </Section>
  );
}
