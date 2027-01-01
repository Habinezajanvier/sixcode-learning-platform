import { useQuery } from "@tanstack/react-query";
import api from "@/app/lib/api";
import { queryRequest } from "@/app/lib/api/request";
import { isUuid } from "@/app/lib/ids";
import { queryKeys } from "@/app/lib/queryKeys";
import { positionUpdates } from "@/app/lib/reorder";
import { useContentMutation } from "./content.hooks";

/** An exercise with its languages, files and grading link, whatever its status. */
export function useManagedExercise(id: string | undefined) {
  return useQuery({
    queryKey: queryKeys.learning.exercise(id ?? ""),
    queryFn: ({ signal }) =>
      api.learning.exercise(id!, queryRequest({ signal })),
    // Authors are served the grading link too; the learner screens never read it.
    select: (res) => res.data as IManagedExercise,
    enabled: isUuid(id),
  });
}

/** Every execution profile an exercise language can use. */
export function useExecutionProfiles() {
  return useQuery({
    queryKey: queryKeys.profiles.execution(),
    queryFn: ({ signal }) =>
      api.profiles.executionProfiles(queryRequest({ signal })),
  });
}

/** Every assessment profile an exercise can be graded by. */
export function useAssessmentProfiles() {
  return useQuery({
    queryKey: queryKeys.profiles.assessment(),
    queryFn: ({ signal }) =>
      api.profiles.assessmentProfiles(queryRequest({ signal })),
  });
}

/** An assessment profile's newest version, or null before its first is recorded. */
export function useLatestAssessmentVersion(profileId: string | null) {
  return useQuery({
    queryKey: queryKeys.profiles.assessmentVersions(profileId ?? ""),
    queryFn: ({ signal }) =>
      api.profiles.assessmentVersions(profileId!, queryRequest({ signal })),
    select: (res) => res.data[0] ?? null,
    enabled: isUuid(profileId ?? undefined),
  });
}

/** Adds, changes, reorders and removes an exercise's languages. */
export function useExerciseLanguageMutations(exerciseId: string) {
  const languages = api.content.exerciseLanguages(exerciseId);
  return {
    add: useContentMutation((body: ExerciseLanguageBody) =>
      languages.create(body),
    ),
    makeDefault: useContentMutation((id: string) =>
      languages.update(id, { isDefault: true }),
    ),
    remove: useContentMutation((id: string) => languages.remove(id)),
    /** Renumbers the languages out of place, one request each. */
    reorder: useContentMutation(
      async (items: { id: string; position: number }[]) => {
        for (const { id, position } of positionUpdates(items)) {
          await languages.update(id, { position });
        }
      },
    ),
  };
}

/** Adds, changes and removes an exercise's starter files. */
export function useExerciseFileMutations(exerciseId: string) {
  const files = api.content.exerciseFiles(exerciseId);
  return {
    add: useContentMutation((body: ExerciseFileBody) => files.create(body)),
    update: useContentMutation(
      ({ id, body }: { id: string; body: Partial<ExerciseFileBody> }) =>
        files.update(id, body),
    ),
    remove: useContentMutation((id: string) => files.remove(id)),
  };
}
