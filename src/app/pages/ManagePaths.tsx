import { NewPathDialog } from "@/app/components/manage/NewPathDialog";
import { managedPathColumns } from "@/app/components/manage/managedPathColumns";
import { DataTable } from "@/app/components/ui/data-table";
import { ErrorState } from "@/app/components/ui/error-state";
import { PastEndState } from "@/app/components/ui/past-end-state";
import { Select } from "@/app/components/ui/select";
import { Typography } from "@/app/components/ui/typography";
import { useListFilters } from "@/app/hooks/listFilters.hooks";
import { useLearningPaths } from "@/app/hooks/learning.hooks";
import { PUBLICATION_STATUSES, publicationStatus } from "@/app/lib/content";
import { TABLE_PAGES } from "@/app/lib/pageSizes";

const FILTERS = { status: PUBLICATION_STATUSES };

export function ManagePaths() {
  const { search, filters, query, isFiltered, update, pagination } =
    useListFilters(FILTERS, TABLE_PAGES);
  const paths = useLearningPaths({
    ...query,
    ...(filters.status && { status: filters.status }),
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <Typography variant="h1">Manage content</Typography>
          <Typography variant="lead">
            Learning paths, their courses, modules and lessons.
          </Typography>
        </div>
        <NewPathDialog />
      </div>
      {paths.error && !paths.data ? (
        <ErrorState
          error={paths.error}
          entity="list of paths"
          onRetry={() => void paths.refetch()}
        />
      ) : (
        <DataTable
          columns={managedPathColumns}
          data={paths.data?.data ?? []}
          isLoading={paths.isPending || paths.isPlaceholderData}
          searchable
          searchPlaceholder="Search paths"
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
              {PUBLICATION_STATUSES.map((value) => (
                <option key={value} value={value}>
                  {publicationStatus(value).label}
                </option>
              ))}
            </Select>
          }
          pagination={pagination(paths.data?.meta.total)}
          emptyState={
            !!paths.data?.meta.total && (
              <PastEndState onFirstPage={() => update({ page: 1 })} />
            )
          }
          emptyTitle={isFiltered ? "No paths match" : "No learning paths yet"}
          emptyDescription={
            isFiltered
              ? "Try another search or status."
              : "Create the first one with New path."
          }
        />
      )}
    </div>
  );
}
