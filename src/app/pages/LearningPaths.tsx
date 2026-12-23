import { useState } from "react";
import { LoadError } from "@/app/components/learning/LoadError";
import { PathCard } from "@/app/components/learning/PathCard";
import { EmptyState } from "@/app/components/ui/empty-state";
import { PageSkeleton } from "@/app/components/ui/page-skeleton";
import { Pagination } from "@/app/components/ui/pagination";
import { Typography } from "@/app/components/ui/typography";
import { useLearningPaths } from "@/app/hooks/learning.hooks";

const PAGE_SIZE = 12;

export function LearningPaths() {
  const [page, setPage] = useState(1);
  const { data, error, isPending, refetch } = useLearningPaths({
    status: "published",
    page,
    limit: PAGE_SIZE,
  });

  return (
    <div className="space-y-10">
      <div className="max-w-2xl space-y-3">
        <Typography variant="h1">Learning paths</Typography>
        <Typography variant="lead">
          Structured routes from your first line of code to job-ready skills.
          Each path is a sequence of courses, modules and hands-on exercises.
        </Typography>
      </div>

      {isPending ? (
        <PageSkeleton />
      ) : error ? (
        <LoadError error={error} entity="catalog" onRetry={refetch} />
      ) : data.data.length === 0 ? (
        <EmptyState
          title="No learning paths yet"
          description="Published paths will appear here."
        />
      ) : (
        <div className="space-y-8">
          <div className="grid gap-6 md:grid-cols-2">
            {data.data.map((path) => (
              <PathCard key={path.id} path={path} />
            ))}
          </div>
          {data.meta.totalPages > 1 && (
            <Pagination
              currentPage={data.meta.page}
              totalPages={data.meta.totalPages}
              totalItems={data.meta.total}
              itemsPerPage={data.meta.limit}
              onPageChange={setPage}
            />
          )}
        </div>
      )}
    </div>
  );
}
