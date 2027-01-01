import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import api from "@/app/lib/api";
import { queryRequest } from "@/app/lib/api/request";
import { isUuid } from "@/app/lib/ids";
import { queryKeys } from "@/app/lib/queryKeys";

const keys = queryKeys.contests;
/** A contest's status and the learner's registration move with the clock: keep them fresh. */
const LIVE = { staleTime: 30_000, refetchOnWindowFocus: true } as const;

/** One page of contests; the previous page stays on screen while the next loads. */
export function useContests(query: ContestQuery) {
  return useQuery({
    queryKey: keys.list(query),
    queryFn: ({ signal }) => api.contests.list(query, queryRequest({ signal })),
    placeholderData: keepPreviousData,
  });
}

/** One contest. Disabled until the id is a UUID. */
export function useContest(id: string | undefined) {
  return useQuery({
    queryKey: keys.detail(id ?? ""),
    queryFn: ({ signal }) => api.contests.get(id!, queryRequest({ signal })),
    select: (res) => res.data,
    enabled: isUuid(id),
    ...LIVE,
  });
}

/**
 * A contest exercise with its starter files, for a participant. Disabled until both
 * ids are UUIDs and `enabled` says the learner may open it.
 */
export function useContestExercise(
  contestId: string | undefined,
  contestExerciseId: string | undefined,
  enabled = true,
) {
  return useQuery({
    queryKey: keys.exercise(contestId ?? "", contestExerciseId ?? ""),
    queryFn: ({ signal }) =>
      api.contests.exercise(
        contestId!,
        contestExerciseId!,
        queryRequest({ signal }),
      ),
    select: (res) => res.data.exercise,
    enabled: enabled && isUuid(contestId) && isUuid(contestExerciseId),
  });
}

/** The learner's registration for a contest; `null` when they haven't registered. */
export function useContestRegistration(id: string | undefined) {
  return useQuery({
    queryKey: keys.registration(id ?? ""),
    queryFn: ({ signal }) =>
      api.contests.registration(id!, queryRequest({ signal })),
    enabled: isUuid(id),
    ...LIVE,
  });
}

/**
 * Registers for a contest. Failures stay silent: the backend's reason (closed, full,
 * not eligible) is shown beside the button instead of as a passing toast.
 */
export function useRegisterContest(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (inviteCode?: string) =>
      api.contests.register(id, inviteCode, { silent: true }),
    onSuccess: ({ data }) => {
      queryClient.setQueryData(keys.registration(id), data);
      void queryClient.invalidateQueries({ queryKey: keys.all() });
    },
  });
}

/** Withdraws from a contest; a refusal is toasted by the request layer. */
export function useWithdrawContest(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => api.contests.withdraw(id),
    onSettled: () => queryClient.invalidateQueries({ queryKey: keys.all() }),
  });
}

/** Looks up the contest an invite code opens; a wrong code is shown on the field. */
export function useContestInvitation() {
  return useMutation({
    mutationFn: (code: string) =>
      api.contests.invitation(code, { silent: true }).then((res) => res.data),
  });
}

const STANDING = { page: 1, limit: 1 };

/**
 * The learner's own standing in a contest: total, rank and best points per exercise,
 * all computed by the backend.
 */
export function useContestStanding(id: string | undefined) {
  return useQuery({
    queryKey: keys.leaderboard(id ?? "", STANDING),
    queryFn: ({ signal }) =>
      api.contests.leaderboard(id!, STANDING, queryRequest({ signal })),
    select: (res) => res.data.me,
    enabled: isUuid(id),
  });
}

/** The learner's submissions to one contest exercise, newest first, a page at a time. */
export function useContestSubmissions(
  contestId: string,
  contestExerciseId: string,
) {
  const query = { contestExerciseId, limit: 10 };
  return useInfiniteQuery({
    queryKey: keys.submissions(contestId, query),
    queryFn: ({ pageParam, signal }) =>
      api.contests.submissions(
        contestId,
        { ...query, page: pageParam },
        queryRequest({ signal }),
      ),
    initialPageParam: 1,
    getNextPageParam: (last) =>
      last.meta.hasNext ? last.meta.page + 1 : undefined,
    select: (data) => ({
      entries: data.pages.flatMap((page) => page.data),
      total: data.pages[0]?.meta.total ?? 0,
    }),
    enabled: isUuid(contestId) && isUuid(contestExerciseId),
  });
}

/**
 * Submits to a contest exercise with a fresh idempotency key, so the request layer's
 * retries never submit twice. The backend refuses late, over-limit or unregistered
 * work, and the request layer toasts why.
 */
export function useSubmitContestExercise(contestId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateContestSubmissionBody) =>
      api.contests.submit(contestId, body, {
        idempotencyKey: crypto.randomUUID(),
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: keys.all() });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.submissions.all(),
      });
    },
  });
}
