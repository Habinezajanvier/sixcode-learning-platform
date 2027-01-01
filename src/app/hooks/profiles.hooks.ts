import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import api from "@/app/lib/api";
import { queryRequest } from "@/app/lib/api/request";
import { isUuid } from "@/app/lib/ids";
import { queryKeys } from "@/app/lib/queryKeys";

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

/** An assessment profile's newest versions, newest first. */
export function useAssessmentVersions(profileId: string | null, limit = 10) {
  return useQuery({
    queryKey: queryKeys.profiles.assessmentVersions(profileId ?? "", limit),
    queryFn: ({ signal }) =>
      api.profiles.assessmentVersions(
        profileId!,
        limit,
        queryRequest({ signal }),
      ),
    select: (res) => res.data,
    enabled: isUuid(profileId ?? undefined),
  });
}

/** An assessment profile's newest version, or null before its first is recorded. */
export function useLatestAssessmentVersion(profileId: string | null) {
  const versions = useAssessmentVersions(profileId, 1);
  return { ...versions, data: versions.data && (versions.data[0] ?? null) };
}

/** A page of assessment profiles for the management list. */
export function useAssessmentProfilePage(query: AssessmentProfileQuery) {
  return useQuery({
    queryKey: queryKeys.profiles.assessmentPage(query),
    queryFn: ({ signal }) =>
      api.profiles.assessmentProfilePage(query, queryRequest({ signal })),
    placeholderData: keepPreviousData,
  });
}

/** One assessment profile with its rules. */
export function useAssessmentProfile(id: string | null | undefined) {
  return useQuery({
    queryKey: queryKeys.profiles.assessmentProfile(id ?? ""),
    queryFn: ({ signal }) =>
      api.profiles.assessmentProfile(id!, queryRequest({ signal })),
    select: (res) => res.data,
    enabled: isUuid(id ?? undefined),
  });
}

/** The profile an exercise is graded by, its overrides and the rules they resolve to. */
export function useExerciseAssessment(exerciseId: string) {
  return useQuery({
    queryKey: queryKeys.learning.exerciseAssessment(exerciseId),
    queryFn: ({ signal }) =>
      api.profiles.exerciseAssessment(exerciseId, queryRequest({ signal })),
    select: (res) => res.data,
    enabled: isUuid(exerciseId),
  });
}

/** A page of execution profiles for the management list. */
export function useExecutionProfilePage(query: ExecutionProfileQuery) {
  return useQuery({
    queryKey: queryKeys.profiles.executionPage(query),
    queryFn: ({ signal }) =>
      api.profiles.executionProfilePage(query, queryRequest({ signal })),
    placeholderData: keepPreviousData,
  });
}

/** One execution profile with its limits. */
export function useExecutionProfile(id: string | undefined) {
  return useQuery({
    queryKey: queryKeys.profiles.executionProfile(id ?? ""),
    queryFn: ({ signal }) =>
      api.profiles.executionProfile(id!, queryRequest({ signal })),
    select: (res) => res.data,
    enabled: isUuid(id),
  });
}

/**
 * A write to a profile. Exercise details embed their languages' profiles, so
 * learning reads refetch along with the profiles.
 */
function useProfileMutation<TVars, TResult>(
  mutationFn: (vars: TVars) => Promise<TResult>,
) {
  const client = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () =>
      Promise.all([
        client.invalidateQueries({ queryKey: queryKeys.profiles.all() }),
        client.invalidateQueries({ queryKey: queryKeys.learning.all() }),
      ]),
  });
}

/** Creates, changes and deletes execution profiles. */
export function useExecutionProfileMutations() {
  const profiles = api.profiles.execution;
  return {
    create: useProfileMutation((body: ExecutionProfileBody) =>
      profiles.create(body),
    ),
    update: useProfileMutation(
      ({ id, body }: { id: string; body: Partial<ExecutionProfileBody> }) =>
        profiles.update(id, body),
    ),
    remove: useProfileMutation((id: string) => profiles.remove(id)),
  };
}

/** Creates, changes and deletes assessment profiles. */
export function useAssessmentProfileMutations() {
  const profiles = api.profiles.assessment;
  return {
    create: useProfileMutation((body: AssessmentProfileBody) =>
      profiles.create(body),
    ),
    update: useProfileMutation(
      ({ id, body }: { id: string; body: Partial<AssessmentProfileBody> }) =>
        profiles.update(id, body),
    ),
    remove: useProfileMutation((id: string) => profiles.remove(id)),
  };
}

/**
 * A profile's test cases, hidden ones included. Dropped from the cache as soon as
 * no screen shows them, so hidden tests don't linger in memory.
 */
export function useTestCases(profileId: string) {
  return useQuery({
    queryKey: queryKeys.profiles.testCases(profileId),
    queryFn: ({ signal }) =>
      api.profiles.testCases(profileId, queryRequest({ signal })),
    enabled: isUuid(profileId),
    gcTime: 0,
  });
}

/** Adds, changes, reorders and deletes a profile's test cases. */
export function useTestCaseMutations(profileId: string) {
  const tests = api.profiles.testCaseWriter(profileId);
  return {
    create: useProfileMutation((body: TestCaseBody) => tests.create(body)),
    update: useProfileMutation(
      ({ id, body }: { id: string; body: Partial<TestCaseBody> }) =>
        tests.update(id, body),
    ),
    remove: useProfileMutation((id: string) => tests.remove(id)),
    reorder: useProfileMutation((ids: string[]) =>
      api.profiles.reorderTestCases(profileId, ids),
    ),
  };
}
