import { WifiOff } from "lucide-react";
import type { LiveStatus } from "@/app/lib/api/leaderboardSocket";
import { formatDateTime } from "@/app/lib/format";

interface LiveIndicatorProps {
  /** Null when scores no longer move. */
  status: LiveStatus | null;
  /** True only when the page shown is the one pushed live. */
  live: boolean;
  serverTime: string | undefined;
}

/** How fresh the standings are: live, refreshed every 30 seconds, or final. */
export function LiveIndicator({
  status,
  live,
  serverTime,
}: LiveIndicatorProps) {
  const text =
    status === null
      ? null
      : live
        ? "Live updates"
        : status === "connecting"
          ? "Connecting for live updates…"
          : "Refreshing every 30 seconds";

  return (
    <p
      role="status"
      className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground"
    >
      {text && (
        <span className="flex items-center gap-1.5">
          {live ? (
            <span aria-hidden className="size-2 rounded-full bg-success" />
          ) : (
            status === "offline" && <WifiOff aria-hidden className="size-3.5" />
          )}
          {text}
        </span>
      )}
      {serverTime && (
        <span>
          As of <time dateTime={serverTime}>{formatDateTime(serverTime)}</time>
        </span>
      )}
    </p>
  );
}
