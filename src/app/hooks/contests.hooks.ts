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

const keys = queryKeys.contests;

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
  });
}

/** The learner's registration for a contest; `null` when they haven't registered. */
export function useContestRegistration(id: string | undefined) {
  return useQuery({
    queryKey: keys.registration(id ?? ""),
    queryFn: ({ signal }) =>
      api.contests.registration(id!, queryRequest({ signal })),
    enabled: isUuid(id),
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
