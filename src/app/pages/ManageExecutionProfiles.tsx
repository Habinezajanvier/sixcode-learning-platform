import { useState } from "react";
import { Plus } from "lucide-react";
import { useNavigate } from "react-router";
import { ExecutionProfileDialog } from "@/app/components/profiles/ExecutionProfileDialog";
import { executionProfileColumns } from "@/app/components/profiles/executionProfileColumns";
import { Button } from "@/app/components/ui/button";
import { DataTable } from "@/app/components/ui/data-table";
import { ErrorState } from "@/app/components/ui/error-state";
import { Select } from "@/app/components/ui/select";
import { Typography } from "@/app/components/ui/typography";
import { useDebouncedValue } from "@/app/hooks/debounce.hooks";
import {
  useExecutionProfileMutations,
  useExecutionProfilePage,
} from "@/app/hooks/profiles.hooks";
import { RUNTIME_OPTIONS } from "@/app/lib/executionProfile";
import { learnPaths } from "@/app/lib/learning";

const PAGE_SIZE = 20;

export function ManageExecutionProfiles() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [runtime, setRuntime] = useState<RuntimeType | "">("");
  const [creating, setCreating] = useState(false);
  const term = useDebouncedValue(search.trim());
  const profiles = useExecutionProfilePage({
    page,
    limit: PAGE_SIZE,
    orderBy: "name",
    orderType: "asc",
    ...(term && { search: term }),
    ...(runtime && { runtimeType: runtime }),
  });
  const { create } = useExecutionProfileMutations();
  const navigate = useNavigate();
  const filtered = !!(term || runtime);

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
          onSearchChange={(value) => {
            setSearch(value);
            setPage(1);
          }}
          filters={
            <Select
              size="sm"
              aria-label="Runs on"
              value={runtime}
              onChange={(event) => {
                setRuntime(event.target.value as RuntimeType | "");
                setPage(1);
              }}
            >
              <option value="">Any runtime</option>
              {RUNTIME_OPTIONS.map(({ value, label }) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Select>
          }
          pagination={
            profiles.data && profiles.data.meta.total > PAGE_SIZE
              ? {
                  page,
                  pageSize: PAGE_SIZE,
                  total: profiles.data.meta.total,
                  onPageChange: setPage,
                }
              : undefined
          }
          emptyTitle={
            filtered ? "No profiles match" : "No execution profiles yet"
          }
          emptyDescription={
            filtered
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
