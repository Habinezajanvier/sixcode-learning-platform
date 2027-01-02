import { LoadError } from "@/app/components/learning/LoadError";
import { PathCard } from "@/app/components/learning/PathCard";
import { PathFilters } from "@/app/components/learning/PathFilters";
import { Button } from "@/app/components/ui/button";
import { EmptyState } from "@/app/components/ui/empty-state";
import { PageSkeleton } from "@/app/components/ui/page-skeleton";
import { ListPagination } from "@/app/components/ui/list-pagination";
import { PastEndState } from "@/app/components/ui/past-end-state";
import { Typography } from "@/app/components/ui/typography";
import { useListFilters } from "@/app/hooks/listFilters.hooks";
import { useLearningPaths } from "@/app/hooks/learning.hooks";
import { useEnrollments } from "@/app/hooks/progress.hooks";
import { DIFFICULTIES } from "@/app/lib/content";
import { CARD_PAGES } from "@/app/lib/pageSizes";

const FILTERS = { difficulty: DIFFICULTIES };

export function LearningPaths() {
  const { search, filters, query, isFiltered, update, clear, pagination } =
    useListFilters(FILTERS, CARD_PAGES);
  const { data, error, isPending, refetch } = useLearningPaths({
    status: "published",
    ...query,
    ...(filters.difficulty && { difficulty: filters.difficulty }),
  });
  // Badges decorate the cards; if enrollments fail, the catalog still shows.
  const { data: enrollments } = useEnrollments();
  const enrollmentFor = (pathId: string) =>
    enrollments?.find((e) => e.learningPathId === pathId);

  return (
    <div className="space-y-10">
      <div className="max-w-2xl space-y-3">
        <Typography variant="h1">Learning paths</Typography>
        <Typography variant="lead">
          Structured routes from your first line of code to job-ready skills.
          Each path is a sequence of courses, modules and hands-on exercises.
        </Typography>
      </div>

      <PathFilters
        search={search}
        onSearchChange={(search) => update({ search })}
        difficulty={filters.difficulty}
        onDifficultyChange={(difficulty) => update({ difficulty })}
      />

      {isPending ? (
        <PageSkeleton />
      ) : error ? (
        <LoadError error={error} entity="catalog" onRetry={refetch} />
      ) : data.data.length === 0 ? (
        data.meta.total > 0 ? (
          <PastEndState onFirstPage={() => update({ page: 1 })} />
        ) : isFiltered ? (
          <EmptyState
            title="No learning paths match"
            description="Try another search or difficulty."
            action={
              <Button variant="neutral" onClick={clear}>
                Clear filters
              </Button>
            }
          />
        ) : (
          <EmptyState
            title="No learning paths yet"
            description="Published paths will appear here."
          />
        )
      ) : (
        <div className="space-y-8">
          <div className="grid gap-6 md:grid-cols-2">
            {data.data.map((path) => (
              <PathCard
                key={path.id}
                path={path}
                enrollment={enrollmentFor(path.id)}
              />
            ))}
          </div>
          <ListPagination pagination={pagination(data.meta.total)} />
        </div>
      )}
    </div>
  );
}
