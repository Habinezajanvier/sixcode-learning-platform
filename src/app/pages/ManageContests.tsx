import { useState } from "react";
import { Plus } from "lucide-react";
import { Link } from "react-router";
import { managedContestColumns } from "@/app/components/manage/contests/managedContestColumns";
import { Button } from "@/app/components/ui/button";
import { DataTable } from "@/app/components/ui/data-table";
import { ErrorState } from "@/app/components/ui/error-state";
import { Select } from "@/app/components/ui/select";
import { Typography } from "@/app/components/ui/typography";
import { useDebouncedValue } from "@/app/hooks/debounce.hooks";
import { useManagedContests } from "@/app/hooks/contestManagement.hooks";
import { CONTEST_FILTERS, contestStatus } from "@/app/lib/contest";
import { learnPaths } from "@/app/lib/learning";

const PAGE_SIZE = 20;

export function ManageContests() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<ContestStatus | "">("");
  const term = useDebouncedValue(search.trim());
  const contests = useManagedContests({
    page,
    limit: PAGE_SIZE,
    ...(term && { search: term }),
    ...(status && { status }),
  });
  const filtered = !!(term || status);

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
          onSearchChange={(value) => {
            setSearch(value);
            setPage(1);
          }}
          filters={
            <Select
              size="sm"
              aria-label="Status"
              value={status}
              onChange={(event) => {
                setStatus(event.target.value as ContestStatus | "");
                setPage(1);
              }}
            >
              <option value="">Any status</option>
              {(["draft", ...CONTEST_FILTERS] as ContestStatus[]).map(
                (value) => (
                  <option key={value} value={value}>
                    {contestStatus(value).label}
                  </option>
                ),
              )}
            </Select>
          }
          pagination={
            contests.data && contests.data.meta.total > PAGE_SIZE
              ? {
                  page,
                  pageSize: PAGE_SIZE,
                  total: contests.data.meta.total,
                  onPageChange: setPage,
                }
              : undefined
          }
          emptyTitle={filtered ? "No contests match" : "No contests yet"}
          emptyDescription={
            filtered
              ? "Try another search or status."
              : "Create one with New contest."
          }
        />
      )}
    </div>
  );
}
