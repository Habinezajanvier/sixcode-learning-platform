import { useEffect, useState } from "react";
import {
  keepPreviousData,
  type QueryClient,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import api from "@/app/lib/api";
import {
  type LiveStatus,
  subscribeLeaderboard,
} from "@/app/lib/api/leaderboardSocket";
import { queryRequest } from "@/app/lib/api/request";
import { queryKeys } from "@/app/lib/queryKeys";

const keys = queryKeys.contests;

/** Standings per page; the backend pushes the first page live at its own size. */
export const LEADERBOARD_PAGE_SIZE = 50;
const POLL_MS = 30_000;
/** Scores still move while a contest runs, and until its results are final. */
const MOVING: ContestStatus[] = ["active", "ended"];

type Cached = ServerResponse<IContestLeaderboard> | undefined;

/**
 * Puts a pushed leaderboard where the page reads it. The push is the backend's first
 * page at its live size: it replaces ours only when the sizes agree, and otherwise
 * prompts a refetch. The learner's own standing is updated wherever it is shown.
 */
function applyUpdate(
  client: QueryClient,
  contestId: string,
  view: IContestLeaderboard,
) {
  const first = keys.leaderboard(contestId, {
    page: 1,
    limit: LEADERBOARD_PAGE_SIZE,
  });
  const size = view.standings?.meta.limit;
  if (!view.standings || size === LEADERBOARD_PAGE_SIZE) {
    client.setQueryData<Cached>(first, { success: true, data: view });
  } else {
    void client.invalidateQueries({ queryKey: first });
  }
  client.setQueriesData<Cached>(
    { queryKey: keys.leaderboard(contestId, { page: 1, limit: 1 }) },
    (old) =>
      old && {
        ...old,
        data: { ...old.data, me: view.me, serverTime: view.serverTime },
      },
  );
}

/**
 * One page of a contest's leaderboard, ranked by the backend. While scores can move,
 * updates arrive over the backend's socket; whenever they can't (connecting, refused,
 * offline, or a page past the first) the page is polled every 30 seconds instead.
 */
export function useContestLeaderboard(contest: IContestDetail, page: number) {
  const client = useQueryClient();
  const moving = MOVING.includes(contest.status);
  const [status, setStatus] = useState<LiveStatus>("connecting");

  useEffect(() => {
    if (!moving) return;
    return subscribeLeaderboard(contest.id, {
      onStatus: setStatus,
      onUpdate: (view) => applyUpdate(client, contest.id, view),
    });
  }, [moving, contest.id, client]);

  const params = { page, limit: LEADERBOARD_PAGE_SIZE };
  const live = moving && status === "live" && page === 1;
  const query = useQuery({
    queryKey: keys.leaderboard(contest.id, params),
    queryFn: ({ signal }) =>
      api.contests.leaderboard(contest.id, params, queryRequest({ signal })),
    select: (res) => res.data,
    placeholderData: keepPreviousData,
    refetchInterval: moving && !live ? POLL_MS : false,
  });

  return { ...query, liveStatus: moving ? status : null, live };
}
