import { ContestCard } from "@/app/components/contests/ContestCard";
import { ContestFilters } from "@/app/components/contests/ContestFilters";
import { JoinContestDialog } from "@/app/components/contests/JoinContestDialog";
import { Button } from "@/app/components/ui/button";
import { EmptyState } from "@/app/components/ui/empty-state";
import { ErrorState } from "@/app/components/ui/error-state";
import { PageSkeleton } from "@/app/components/ui/page-skeleton";
import { ListPagination } from "@/app/components/ui/list-pagination";
import { PastEndState } from "@/app/components/ui/past-end-state";
import { Typography } from "@/app/components/ui/typography";
import { useContests } from "@/app/hooks/contests.hooks";
import { useListFilters } from "@/app/hooks/listFilters.hooks";
import { CONTEST_FILTERS } from "@/app/lib/contest";
import { CARD_PAGES } from "@/app/lib/pageSizes";

const FILTERS = { status: CONTEST_FILTERS };

export function Contests() {
  const { search, filters, query, isFiltered, update, clear, pagination } =
    useListFilters(FILTERS, CARD_PAGES);
  const { data, error, isPending, refetch } = useContests({
    ...query,
    ...(filters.status && { status: filters.status }),
  });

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
        onSearchChange={(search) => update({ search })}
        status={filters.status}
        onStatusChange={(status) => update({ status })}
      />

      {isPending ? (
        <PageSkeleton />
      ) : error ? (
        <ErrorState error={error} entity="contests" onRetry={refetch} />
      ) : data.data.length === 0 ? (
        data.meta.total > 0 ? (
          <PastEndState onFirstPage={() => update({ page: 1 })} />
        ) : isFiltered ? (
          <EmptyState
            title="No contests match"
            description="Try another search or status."
            action={
              <Button variant="neutral" onClick={clear}>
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
          <ListPagination pagination={pagination(data.meta.total)} />
        </div>
      )}
    </div>
  );
}
