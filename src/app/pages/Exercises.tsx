import { Code2 } from "lucide-react";
import { ExerciseCard } from "@/app/components/learning/ExerciseCard";
import { ExerciseFilters } from "@/app/components/learning/ExerciseFilters";
import { LoadError } from "@/app/components/learning/LoadError";
import { Button } from "@/app/components/ui/button";
import { EmptyState } from "@/app/components/ui/empty-state";
import { PageSkeleton } from "@/app/components/ui/page-skeleton";
import { Pagination } from "@/app/components/ui/pagination";
import { Typography } from "@/app/components/ui/typography";
import { useExerciseFilters } from "@/app/hooks/exerciseFilters.hooks";
import { useExercises } from "@/app/hooks/learning.hooks";
import { languageNames } from "@/app/lib/learning";

const PAGE_SIZE = 12;

export function Exercises() {
  const { filters, query, isFiltered, update, clear } =
    useExerciseFilters(PAGE_SIZE);
  const { data, error, isPending, isPlaceholderData, refetch } =
    useExercises(query);

  return (
    <div className="space-y-10">
      <div className="max-w-2xl space-y-3">
        <Typography variant="h1">Exercises</Typography>
        <Typography variant="lead">
          Hands-on problems from every course. Pick one and solve it in the IDE;
          your best score is kept.
        </Typography>
      </div>

      <ExerciseFilters filters={filters} onChange={update} />

      {isPending ? (
        <PageSkeleton />
      ) : error ? (
        <LoadError error={error} entity="exercises" onRetry={refetch} />
      ) : data.data.length === 0 ? (
        isFiltered ? (
          <EmptyState
            icon={Code2}
            title="No exercises match"
            description="Try another search or fewer filters."
            action={
              <Button variant="neutral" onClick={clear}>
                Clear filters
              </Button>
            }
          />
        ) : (
          <EmptyState
            icon={Code2}
            title="No exercises yet"
            description="Published exercises will appear here."
          />
        )
      ) : (
        <div className="space-y-8" aria-busy={isPlaceholderData}>
          <Typography variant="caption" role="status">
            {data.meta.total} {data.meta.total === 1 ? "exercise" : "exercises"}
          </Typography>
          <ul className="space-y-4">
            {data.data.map((exercise) => (
              <li key={exercise.id}>
                <ExerciseCard
                  exercise={exercise}
                  languages={languageNames(
                    exercise.languages.map((l) => l.language),
                  )}
                  progress={exercise.progress}
                  location={[
                    exercise.module.course.learningPath.title,
                    exercise.module.course.title,
                    exercise.module.title,
                  ]}
                />
              </li>
            ))}
          </ul>
          {data.meta.totalPages > 1 && (
            <Pagination
              currentPage={data.meta.page}
              totalPages={data.meta.totalPages}
              totalItems={data.meta.total}
              itemsPerPage={data.meta.limit}
              onPageChange={(page) => update({ page })}
            />
          )}
        </div>
      )}
    </div>
  );
}
