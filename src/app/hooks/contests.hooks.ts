import { keepPreviousData, useQuery } from "@tanstack/react-query";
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
