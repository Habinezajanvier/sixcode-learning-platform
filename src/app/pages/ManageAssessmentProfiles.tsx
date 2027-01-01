import { useState } from "react";
import { Plus } from "lucide-react";
import { useNavigate } from "react-router";
import { AssessmentProfileDialog } from "@/app/components/profiles/AssessmentProfileDialog";
import { assessmentProfileColumns } from "@/app/components/profiles/assessmentProfileColumns";
import { Button } from "@/app/components/ui/button";
import { DataTable } from "@/app/components/ui/data-table";
import { ErrorState } from "@/app/components/ui/error-state";
import { Select } from "@/app/components/ui/select";
import { Typography } from "@/app/components/ui/typography";
import { useDebouncedValue } from "@/app/hooks/debounce.hooks";
import {
  useAssessmentProfileMutations,
  useAssessmentProfilePage,
} from "@/app/hooks/profiles.hooks";
import { ASSESSMENT_TYPE_OPTIONS } from "@/app/lib/assessmentProfile";
import { learnPaths } from "@/app/lib/learning";

const PAGE_SIZE = 20;

export function ManageAssessmentProfiles() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [type, setType] = useState<AssessmentType | "">("");
  const [creating, setCreating] = useState(false);
  const term = useDebouncedValue(search.trim());
  const profiles = useAssessmentProfilePage({
    page,
    limit: PAGE_SIZE,
    orderBy: "name",
    orderType: "asc",
    ...(term && { search: term }),
    ...(type && { assessmentType: type }),
  });
  const { create } = useAssessmentProfileMutations();
  const navigate = useNavigate();
  const filtered = !!(term || type);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <Typography variant="h1">Assessment profiles</Typography>
          <Typography variant="lead">
            How submissions are checked, marked and reported to learners.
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
          entity="list of assessment profiles"
          onRetry={() => void profiles.refetch()}
        />
      ) : (
        <DataTable
          columns={assessmentProfileColumns}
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
              aria-label="Assessment type"
              value={type}
              onChange={(event) => {
                setType(event.target.value as AssessmentType | "");
                setPage(1);
              }}
            >
              <option value="">Any type</option>
              {ASSESSMENT_TYPE_OPTIONS.map(({ value, label }) => (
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
            filtered ? "No profiles match" : "No assessment profiles yet"
          }
          emptyDescription={
            filtered
              ? "Try another search or type."
              : "Create one with New profile, then choose it in an exercise's Grading tab."
          }
        />
      )}
      <AssessmentProfileDialog
        open={creating}
        onOpenChange={setCreating}
        isPending={create.isPending}
        onSave={(body) =>
          create
            .mutateAsync(body)
            .then((res) => navigate(learnPaths.assessmentProfile(res.data.id)))
        }
      />
    </div>
  );
}
