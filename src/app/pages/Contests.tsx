import { useState } from "react";
import { ContestCard } from "@/app/components/contests/ContestCard";
import { ContestFilters } from "@/app/components/contests/ContestFilters";
import { JoinContestDialog } from "@/app/components/contests/JoinContestDialog";
import { Button } from "@/app/components/ui/button";
import { EmptyState } from "@/app/components/ui/empty-state";
import { ErrorState } from "@/app/components/ui/error-state";
import { PageSkeleton } from "@/app/components/ui/page-skeleton";
import { Pagination } from "@/app/components/ui/pagination";
import { Typography } from "@/app/components/ui/typography";
import { useContests } from "@/app/hooks/contests.hooks";
import { useDebouncedValue } from "@/app/hooks/debounce.hooks";

const PAGE_SIZE = 12;

export function Contests() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<ContestStatus | "">("");
  const query = useDebouncedValue(search.trim());
  const { data, error, isPending, refetch } = useContests({
    page,
    limit: PAGE_SIZE,
    ...(query && { search: query }),
    ...(status && { status }),
  });

  const filtered = Boolean(query || status);
  const clearFilters = () => {
    setSearch("");
    setStatus("");
    setPage(1);
  };

  return (
    <div className="space-y-10">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl space-y-3">
          <Typography variant="h1">Contests</Typography>
          <Typography variant="lead">
            Timed coding challenges. Register, solve the exercises before time
            runs out, and see how you rank.
          </Typography>
        </div>
        <JoinContestDialog />
      </div>

      <ContestFilters
        search={search}
        onSearchChange={(value) => {
          setSearch(value);
          setPage(1);
        }}
        status={status}
        onStatusChange={(value) => {
          setStatus(value);
          setPage(1);
        }}
      />

      {isPending ? (
        <PageSkeleton />
      ) : error ? (
        <ErrorState error={error} entity="contests" onRetry={refetch} />
      ) : data.data.length === 0 ? (
        filtered ? (
          <EmptyState
            title="No contests match"
            description="Try another search or status."
            action={
              <Button variant="neutral" onClick={clearFilters}>
                Clear filters
              </Button>
            }
          />
        ) : (
          <EmptyState
            title="No contests yet"
            description="Contests open to you will appear here."
          />
        )
      ) : (
        <div className="space-y-8">
          <div className="grid gap-6 md:grid-cols-2">
            {data.data.map((contest) => (
              <ContestCard key={contest.id} contest={contest} />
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
