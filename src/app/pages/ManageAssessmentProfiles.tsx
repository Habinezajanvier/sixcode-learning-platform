import { useState } from "react";
import { Plus } from "lucide-react";
import { useNavigate } from "react-router";
import { AssessmentProfileDialog } from "@/app/components/profiles/AssessmentProfileDialog";
import { assessmentProfileColumns } from "@/app/components/profiles/assessmentProfileColumns";
import { Button } from "@/app/components/ui/button";
import { DataTable } from "@/app/components/ui/data-table";
import { ErrorState } from "@/app/components/ui/error-state";
import { PastEndState } from "@/app/components/ui/past-end-state";
import { Select } from "@/app/components/ui/select";
import { Typography } from "@/app/components/ui/typography";
import { useListFilters } from "@/app/hooks/listFilters.hooks";
import {
  useAssessmentProfileMutations,
  useAssessmentProfilePage,
} from "@/app/hooks/profiles.hooks";
import { ASSESSMENT_TYPE_OPTIONS } from "@/app/lib/assessmentProfile";
import { learnPaths } from "@/app/lib/learning";
import { TABLE_PAGES } from "@/app/lib/pageSizes";

const FILTERS = {
  assessmentType: ASSESSMENT_TYPE_OPTIONS.map(({ value }) => value),
};

export function ManageAssessmentProfiles() {
  const { search, filters, query, isFiltered, update, pagination } =
    useListFilters(FILTERS, TABLE_PAGES);
  const [creating, setCreating] = useState(false);
  const profiles = useAssessmentProfilePage({
    ...query,
    orderBy: "name",
    orderType: "asc",
    ...(filters.assessmentType && { assessmentType: filters.assessmentType }),
  });
  const { create } = useAssessmentProfileMutations();
  const navigate = useNavigate();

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
          onSearchChange={(search) => update({ search })}
          filters={
            <Select
              size="sm"
              aria-label="Assessment type"
              value={filters.assessmentType}
              onChange={(event) =>
                update({
                  assessmentType: event.target
                    .value as typeof filters.assessmentType,
                })
              }
            >
              <option value="">Any type</option>
              {ASSESSMENT_TYPE_OPTIONS.map(({ value, label }) => (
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
            isFiltered ? "No profiles match" : "No assessment profiles yet"
          }
          emptyDescription={
            isFiltered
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
