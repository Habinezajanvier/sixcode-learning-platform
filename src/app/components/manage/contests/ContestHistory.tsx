import { useState } from "react";
import { EmptyState } from "@/app/components/ui/empty-state";
import { ErrorState } from "@/app/components/ui/error-state";
import { Pagination } from "@/app/components/ui/pagination";
import { Skeleton } from "@/app/components/ui/skeleton";
import {
  CONTEST_EVENTS_PAGE_SIZE,
  useContestEvents,
} from "@/app/hooks/contestManagement.hooks";
import { contestEventText } from "@/app/lib/contestEvents";
import { formatDateTime } from "@/app/lib/format";

export function ContestHistory({ contestId }: { contestId: string }) {
  const [page, setPage] = useState(1);
  const events = useContestEvents(contestId, page);

  if (events.isPending) return <Skeleton className="h-40 w-full" />;
  if (events.isError)
    return (
      <ErrorState error={events.error} onRetry={() => void events.refetch()} />
    );
  const { data, meta } = events.data;
  if (data.length === 0)
    return (
      <EmptyState
        title="Nothing has happened yet"
        description="Publishing, registrations, submissions and status changes are recorded here."
      />
    );
  return (
    <div className="space-y-4">
      <ol aria-label="Contest history" className="divide-y rounded-lg border">
        {data.map((event) => (
          <li
            key={event.id}
            className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4"
          >
            <span className="text-sm">{contestEventText(event)}</span>
            <time
              dateTime={event.createdAt}
              className="shrink-0 font-mono text-xs text-muted-foreground"
            >
              {formatDateTime(event.createdAt)}
            </time>
          </li>
        ))}
      </ol>
      {meta.total > CONTEST_EVENTS_PAGE_SIZE && (
        <Pagination
          currentPage={page}
          totalPages={Math.ceil(meta.total / CONTEST_EVENTS_PAGE_SIZE)}
          totalItems={meta.total}
          itemsPerPage={CONTEST_EVENTS_PAGE_SIZE}
          onPageChange={setPage}
        />
      )}
    </div>
  );
}
