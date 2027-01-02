import { Plus } from "lucide-react";
import { Link } from "react-router";
import { managedContestColumns } from "@/app/components/manage/contests/managedContestColumns";
import { Button } from "@/app/components/ui/button";
import { DataTable } from "@/app/components/ui/data-table";
import { ErrorState } from "@/app/components/ui/error-state";
import { PastEndState } from "@/app/components/ui/past-end-state";
import { Select } from "@/app/components/ui/select";
import { Typography } from "@/app/components/ui/typography";
import { useListFilters } from "@/app/hooks/listFilters.hooks";
import { useManagedContests } from "@/app/hooks/contestManagement.hooks";
import { CONTEST_FILTERS, contestStatus } from "@/app/lib/contest";
import { learnPaths } from "@/app/lib/learning";
import { TABLE_PAGES } from "@/app/lib/pageSizes";

const FILTERS = { status: ["draft", ...CONTEST_FILTERS] as ContestStatus[] };

export function ManageContests() {
  const { search, filters, query, isFiltered, update, pagination } =
    useListFilters(FILTERS, TABLE_PAGES);
  const contests = useManagedContests({
    ...query,
    ...(filters.status && { status: filters.status }),
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <Typography variant="h1">Contests</Typography>
          <Typography variant="lead">
            Timed competitions: their schedule, exercises and rules.
          </Typography>
        </div>
        <Button asChild variant="ink">
          <Link to={learnPaths.newContest()}>
            <Plus aria-hidden />
            New contest
          </Link>
        </Button>
      </div>
      {contests.error && !contests.data ? (
        <ErrorState
          error={contests.error}
          entity="list of contests"
          onRetry={() => void contests.refetch()}
        />
      ) : (
        <DataTable
          columns={managedContestColumns}
          data={contests.data?.data ?? []}
          isLoading={contests.isPending || contests.isPlaceholderData}
          searchable
          searchPlaceholder="Search contests"
          searchValue={search}
          onSearchChange={(search) => update({ search })}
          filters={
            <Select
              size="sm"
              aria-label="Status"
              value={filters.status}
              onChange={(event) =>
                update({ status: event.target.value as typeof filters.status })
              }
            >
              <option value="">Any status</option>
              {FILTERS.status.map((value) => (
                <option key={value} value={value}>
                  {contestStatus(value).label}
                </option>
              ))}
            </Select>
          }
          pagination={pagination(contests.data?.meta.total)}
          emptyState={
            !!contests.data?.meta.total && (
              <PastEndState onFirstPage={() => update({ page: 1 })} />
            )
          }
          emptyTitle={isFiltered ? "No contests match" : "No contests yet"}
          emptyDescription={
            isFiltered
              ? "Try another search or status."
              : "Create one with New contest."
          }
        />
      )}
    </div>
  );
}
