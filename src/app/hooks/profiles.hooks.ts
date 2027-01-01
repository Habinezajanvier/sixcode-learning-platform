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
