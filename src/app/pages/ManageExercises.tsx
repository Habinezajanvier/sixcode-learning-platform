import { managedExerciseColumns } from "@/app/components/manage/exercises/managedExerciseColumns";
import { ManagedExerciseFilters } from "@/app/components/manage/exercises/ManagedExerciseFilters";
import { NewExerciseDialog } from "@/app/components/manage/exercises/NewExerciseDialog";
import { DataTable } from "@/app/components/ui/data-table";
import { ErrorState } from "@/app/components/ui/error-state";
import { PastEndState } from "@/app/components/ui/past-end-state";
import { Typography } from "@/app/components/ui/typography";
import { useExercises } from "@/app/hooks/learning.hooks";
import { useListFilters } from "@/app/hooks/listFilters.hooks";
import {
  EXERCISE_VISIBILITY_OPTIONS,
  PUBLICATION_STATUSES,
} from "@/app/lib/content";
import { TABLE_PAGES } from "@/app/lib/pageSizes";

const FILTERS = {
  status: PUBLICATION_STATUSES,
  visibility: EXERCISE_VISIBILITY_OPTIONS.map(({ value }) => value),
};

/** Every exercise, whatever its module, status or visibility. */
export function ManageExercises() {
  const { search, filters, query, isFiltered, update, pagination } =
    useListFilters(FILTERS, TABLE_PAGES);
  const exercises = useExercises({
    ...query,
    orderBy: "createdAt",
    orderType: "desc",
    ...(filters.status && { status: filters.status }),
    ...(filters.visibility && { visibility: filters.visibility }),
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <Typography variant="h1">Exercises</Typography>
          <Typography variant="lead">
            Every exercise across your courses, with or without a lesson.
          </Typography>
        </div>
        <NewExerciseDialog />
      </div>
      {exercises.error && !exercises.data ? (
        <ErrorState
          error={exercises.error}
          entity="list of exercises"
          onRetry={() => void exercises.refetch()}
        />
      ) : (
        <DataTable
          columns={managedExerciseColumns}
          data={exercises.data?.data ?? []}
          isLoading={exercises.isPending || exercises.isPlaceholderData}
          searchable
          searchPlaceholder="Search exercises"
          searchValue={search}
          onSearchChange={(search) => update({ search })}
          filters={
            <ManagedExerciseFilters filters={filters} onChange={update} />
          }
          pagination={pagination(exercises.data?.meta.total)}
          emptyState={
            !!exercises.data?.meta.total && (
              <PastEndState onFirstPage={() => update({ page: 1 })} />
            )
          }
          emptyTitle={isFiltered ? "No exercises match" : "No exercises yet"}
          emptyDescription={
            isFiltered
              ? "Try another search or filter."
              : "Create one with New exercise."
          }
        />
      )}
    </div>
  );
}
