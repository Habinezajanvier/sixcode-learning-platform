import { useState } from "react";
import { NewPathDialog } from "@/app/components/manage/NewPathDialog";
import { managedPathColumns } from "@/app/components/manage/managedPathColumns";
import { DataTable } from "@/app/components/ui/data-table";
import { ErrorState } from "@/app/components/ui/error-state";
import { Select } from "@/app/components/ui/select";
import { Typography } from "@/app/components/ui/typography";
import { useDebouncedValue } from "@/app/hooks/debounce.hooks";
import { useLearningPaths } from "@/app/hooks/learning.hooks";
import { PUBLICATION_STATUSES, publicationStatus } from "@/app/lib/content";

const PAGE_SIZE = 20;

export function ManagePaths() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<PublicationStatus | "">("");
  const term = useDebouncedValue(search.trim());
  const paths = useLearningPaths({
    page,
    limit: PAGE_SIZE,
    ...(term && { search: term }),
    ...(status && { status }),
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
                setStatus(event.target.value as PublicationStatus | "");
                setPage(1);
              }}
            >
              <option value="">Any status</option>
              {PUBLICATION_STATUSES.map((value) => (
                <option key={value} value={value}>
                  {publicationStatus(value).label}
                </option>
              ))}
            </Select>
          }
          pagination={
            paths.data && paths.data.meta.total > PAGE_SIZE
              ? {
                  page,
                  pageSize: PAGE_SIZE,
                  total: paths.data.meta.total,
                  onPageChange: setPage,
                }
              : undefined
          }
          emptyTitle={
            term || status ? "No paths match" : "No learning paths yet"
          }
          emptyDescription={
            term || status
              ? "Try another search or status."
              : "Create the first one with New path."
          }
        />
      )}
    </div>
  );
}
