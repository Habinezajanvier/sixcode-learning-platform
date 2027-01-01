import type { Socket } from "socket.io-client";
import { VITE_API_BASE_URL } from "@/app/lib/constant";
import { getAccessToken } from "@/app/lib/session";

/** Whether leaderboard updates arrive live, are being connected, or must be polled. */
export type LiveStatus = "connecting" | "live" | "offline";

interface LeaderboardHandlers {
  onUpdate: (view: IContestLeaderboard) => void;
  onStatus: (status: LiveStatus) => void;
}

const SCOPES: LeaderboardScope[] = ["staff", "full", "own"];
const JOIN_TIMEOUT_MS = 10_000;

/** The backend's socket.io namespace hangs off its origin, not the REST prefix. */
export function leaderboardSocketUrl(
  base = VITE_API_BASE_URL ?? "http://localhost:3000/api/v1",
) {
  return `${new URL(base).origin}/leaderboard`;
}

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

/**
 * A pushed leaderboard for this contest, or null when the message isn't one. Pushed
 * data is checked like any response from outside before it reaches the cache.
 */
export function parseLeaderboardUpdate(
  value: unknown,
  contestId: string,
): IContestLeaderboard | null {
  if (!isObject(value) || value.contestId !== contestId) return null;
  if (!SCOPES.includes(value.scope as LeaderboardScope)) return null;
  if (typeof value.serverTime !== "string") return null;
  const { standings, me } = value;
  if (
    standings !== null &&
    !(
      isObject(standings) &&
      Array.isArray(standings.items) &&
      isObject(standings.meta)
    )
  ) {
    return null;
  }
  if (me !== null && !isObject(me)) return null;
  return value as unknown as IContestLeaderboard;
}

/**
 * Follows a contest's leaderboard over the backend's socket. The client loads on first
 * use; it rejoins after every reconnect, and reports "offline" whenever updates stop,
 * so the caller can fall back to polling. Returns the unsubscribe.
 */
export function subscribeLeaderboard(
  contestId: string,
  { onUpdate, onStatus }: LeaderboardHandlers,
) {
  let closed = false;
  let socket: Socket | undefined;
  const report = (status: LiveStatus) => {
    if (!closed) onStatus(status);
  };

  import("socket.io-client")
    .then(({ io }) => {
      if (closed) return;
      socket = io(leaderboardSocketUrl(), {
        auth: (send) => send({ token: getAccessToken() }),
        transports: ["websocket"],
        reconnectionDelayMax: 30_000,
      });
      const live = socket;
      live.on("connect", () => {
        live
          .timeout(JOIN_TIMEOUT_MS)
          .emitWithAck("leaderboard:join", { contestId })
          .then((ack: unknown) => {
            const view =
              isObject(ack) && ack.success === true
                ? parseLeaderboardUpdate(ack.data, contestId)
                : null;
            if (!view) {
              // Refused (not visible, not found): polling takes over.
              report("offline");
              live.disconnect();
              return;
            }
            if (!closed) onUpdate(view);
            report("live");
          })
          .catch(() => report("offline"));
      });
      live.on("leaderboard:update", (message: unknown) => {
        const view = parseLeaderboardUpdate(message, contestId);
        if (view && !closed) onUpdate(view);
      });
      live.on("disconnect", () => report("offline"));
      live.on("connect_error", () => report("offline"));
      live.io.on("reconnect_attempt", () => report("connecting"));
    })
    .catch(() => report("offline"));

  return () => {
    closed = true;
    if (!socket) return;
    if (socket.connected) socket.emit("leaderboard:leave", { contestId });
    socket.disconnect();
  };
}
