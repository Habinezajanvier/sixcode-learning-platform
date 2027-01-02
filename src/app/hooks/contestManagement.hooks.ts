import {
  keepPreviousData,
  useMutation,
  useQueries,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import api from "@/app/lib/api";
import { queryRequest } from "@/app/lib/api/request";
import { isUuid } from "@/app/lib/ids";
import { queryKeys } from "@/app/lib/queryKeys";
import { positionUpdates } from "@/app/lib/reorder";

const manage = api.contestManagement;

/**
 * How many languages each of a draft's exercises offers, keyed by exercise id,
 * for the publish warnings; the contest detail doesn't carry them.
 */
export function useContestExerciseLanguages(contest: IManagedContest) {
  const ids =
    contest.status === "draft"
      ? contest.exercises.map((e) => e.exerciseId)
      : [];
  return useQueries({
    queries: ids.map((id) => ({
      // Shares the authoring cache, so editing the exercise refreshes the warning.
      queryKey: queryKeys.learning.exercise(id),
      queryFn: ({ signal }: { signal: AbortSignal }) =>
        api.learning.exercise(id, queryRequest({ signal })),
    })),
    combine: (results) =>
      Object.fromEntries(
        results.flatMap((result, i) =>
          result.data ? [[ids[i], result.data.data.languages.length]] : [],
        ),
      ) as Partial<Record<string, number>>,
  });
}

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

export const CONTEST_PARTICIPANTS_PAGE_SIZE = 20;

/** A page of a contest's participants, optionally of one status. */
export function useContestParticipants(
  contestId: string,
  query: ContestParticipantQuery,
) {
  return useQuery({
    queryKey: queryKeys.contests.participants(contestId, query),
    queryFn: ({ signal }) =>
      manage.participants(contestId, query, queryRequest({ signal })),
    placeholderData: keepPreviousData,
  });
}

/** Disqualifies and reinstates a contest's participants. */
export function useParticipantMutations(contestId: string) {
  return {
    disqualify: useContestWrite(
      ({ participantId, reason }: { participantId: string; reason: string }) =>
        manage.disqualify(contestId, participantId, reason),
    ),
    reinstate: useContestWrite((participantId: string) =>
      manage.reinstate(contestId, participantId),
    ),
  };
}

export const CONTEST_EVENTS_PAGE_SIZE = 20;

/** A page of a contest's history, newest first. */
export function useContestEvents(contestId: string, page: number) {
  return useQuery({
    queryKey: queryKeys.contests.events(contestId, page),
    queryFn: ({ signal }) =>
      manage.events(
        contestId,
        { page, limit: CONTEST_EVENTS_PAGE_SIZE },
        queryRequest({ signal }),
      ),
    placeholderData: keepPreviousData,
  });
}
