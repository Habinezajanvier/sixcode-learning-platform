import { useState } from "react";
import { Plus } from "lucide-react";
import { useNavigate } from "react-router";
import { ExecutionProfileDialog } from "@/app/components/profiles/ExecutionProfileDialog";
import { executionProfileColumns } from "@/app/components/profiles/executionProfileColumns";
import { Button } from "@/app/components/ui/button";
import { DataTable } from "@/app/components/ui/data-table";
import { ErrorState } from "@/app/components/ui/error-state";
import { PastEndState } from "@/app/components/ui/past-end-state";
import { Select } from "@/app/components/ui/select";
import { Typography } from "@/app/components/ui/typography";
import { useListFilters } from "@/app/hooks/listFilters.hooks";
import {
  useExecutionProfileMutations,
  useExecutionProfilePage,
} from "@/app/hooks/profiles.hooks";
import { RUNTIME_OPTIONS } from "@/app/lib/executionProfile";
import { learnPaths } from "@/app/lib/learning";
import { TABLE_PAGES } from "@/app/lib/pageSizes";

const FILTERS = { runtimeType: RUNTIME_OPTIONS.map(({ value }) => value) };

export function ManageExecutionProfiles() {
  const { search, filters, query, isFiltered, update, pagination } =
    useListFilters(FILTERS, TABLE_PAGES);
  const [creating, setCreating] = useState(false);
  const profiles = useExecutionProfilePage({
    ...query,
    orderBy: "name",
    orderType: "asc",
    ...(filters.runtimeType && { runtimeType: filters.runtimeType }),
  });
  const { create } = useExecutionProfileMutations();
  const navigate = useNavigate();

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <Typography variant="h1">Execution profiles</Typography>
          <Typography variant="lead">
            The languages, runtimes and limits exercises run with.
          </Typography>
        </div>
        <Button variant="ink" onClick={() => setCreating(true)}>
          <Plus aria-hidden />
          New profile
        </Button>
      </div>
      {profiles.error && !profiles.data ? (
        <ErrorState
          error={profiles.error}
          entity="list of execution profiles"
          onRetry={() => void profiles.refetch()}
        />
      ) : (
        <DataTable
          columns={executionProfileColumns}
          data={profiles.data?.data ?? []}
          isLoading={profiles.isPending || profiles.isPlaceholderData}
          searchable
          searchPlaceholder="Search profiles"
          searchValue={search}
          onSearchChange={(search) => update({ search })}
          filters={
            <Select
              size="sm"
              aria-label="Runs on"
              value={filters.runtimeType}
              onChange={(event) =>
                update({
                  runtimeType: event.target.value as typeof filters.runtimeType,
                })
              }
            >
              <option value="">Any runtime</option>
              {RUNTIME_OPTIONS.map(({ value, label }) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Select>
          }
          pagination={pagination(profiles.data?.meta.total)}
          emptyState={
            !!profiles.data?.meta.total && (
              <PastEndState onFirstPage={() => update({ page: 1 })} />
            )
          }
          emptyTitle={
            isFiltered ? "No profiles match" : "No execution profiles yet"
          }
          emptyDescription={
            isFiltered
              ? "Try another search or runtime."
              : "Create one with New profile, then add it to exercises as a language."
          }
        />
      )}
      <ExecutionProfileDialog
        open={creating}
        onOpenChange={setCreating}
        isPending={create.isPending}
        onSave={(body) =>
          create
            .mutateAsync(body)
            .then((res) => navigate(learnPaths.executionProfile(res.data.id)))
        }
      />
    </div>
  );
}
