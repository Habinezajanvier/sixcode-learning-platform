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
import { positionUpdates } from "@/app/lib/reorder";

const manage = api.contestManagement;

/** A page of contests for the management list, drafts included. */
export function useManagedContests(query: ManagedContestQuery) {
  return useQuery({
    queryKey: queryKeys.contests.managed(query),
    queryFn: ({ signal }) => manage.list(query, queryRequest({ signal })),
    placeholderData: keepPreviousData,
  });
}

/** One contest with its exercises and invite code, whatever its status. */
export function useManagedContest(id: string | undefined) {
  return useQuery({
    queryKey: queryKeys.contests.managedDetail(id ?? ""),
    queryFn: ({ signal }) => manage.get(id!, queryRequest({ signal })),
    select: (res) => res.data,
    enabled: isUuid(id),
  });
}

/** A contest write; learner contest screens refetch too, since they show the same contest. */
function useContestWrite<TVars, TResult>(
  mutationFn: (vars: TVars) => Promise<TResult>,
) {
  const client = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () =>
      client.invalidateQueries({ queryKey: queryKeys.contests.all() }),
  });
}

/** Creates, changes, moves through its lifecycle and deletes a contest. */
export function useContestMutations() {
  return {
    create: useContestWrite((body: ContestBody) =>
      manage.contests.create(body),
    ),
    update: useContestWrite(
      ({ id, body }: { id: string; body: Partial<ContestBody> }) =>
        manage.contests.update(id, body),
    ),
    remove: useContestWrite((id: string) => manage.contests.remove(id)),
    publish: useContestWrite((id: string) => manage.publish(id)),
    unpublish: useContestWrite((id: string) => manage.unpublish(id)),
    cancel: useContestWrite(({ id, reason }: { id: string; reason: string }) =>
      manage.cancel(id, reason),
    ),
    rotateInvite: useContestWrite((id: string) => manage.rotateInviteCode(id)),
  };
}

/** Adds, changes, reorders and removes a draft contest's exercises. */
export function useContestExerciseMutations(contestId: string) {
  const exercises = manage.exercises(contestId);
  return {
    add: useContestWrite((body: ContestExerciseBody) => exercises.create(body)),
    update: useContestWrite(
      ({
        id,
        body,
      }: {
        id: string;
        body: Omit<Partial<ContestExerciseBody>, "exerciseId">;
      }) => exercises.update(id, body),
    ),
    remove: useContestWrite((id: string) => exercises.remove(id)),
    /** Renumbers the exercises out of place, one request each. */
    reorder: useContestWrite(
      async (items: { id: string; position: number }[]) => {
        for (const { id, position } of positionUpdates(items)) {
          await exercises.update(id, { position });
        }
      },
    ),
  };
}
