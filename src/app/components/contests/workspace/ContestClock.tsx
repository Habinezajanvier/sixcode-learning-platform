import { Timer, WifiOff } from "lucide-react";
import { cn } from "@/app/components/ui/utils";
import { useContestClock } from "@/app/hooks/contestClock.hooks";
import { formatTimeLeft } from "@/app/lib/contestSchedule";
import { formatDateTime } from "@/app/lib/format";

const WARN_MS = 5 * 60_000;

/** What screen readers hear: only at thresholds, never every second. */
function announcement(left: number, over: boolean) {
  if (over) return "Your time is up";
  if (left <= 60_000) return "Less than a minute left";
  if (left <= WARN_MS) return "Less than 5 minutes left";
  return "";
}

/**
 * Time left before the learner's deadline, counted against the backend's clock rather
 * than this device's. It only informs: the backend alone decides what is late.
 */
export function ContestClock({ contest }: { contest: IContestDetail }) {
  const clock = useContestClock(contest);
  const over = !!clock.notice;
  const ends = clock.milestone?.at;
  const warn = !over && clock.left <= WARN_MS;

  return (
    <div
      className={cn(
        "flex items-center gap-1.5 rounded-md border px-2 py-1 font-mono text-xs tabular-nums",
        (warn || over) && "border-warning/50 text-warning",
      )}
      title={
        ends && !over ? `Your time ends ${formatDateTime(ends)}` : undefined
      }
    >
      <Timer aria-hidden className="size-3.5" />
      {over ? (
        <span>Time's up</span>
      ) : (
        <span>
          <span className="sr-only">Time left: </span>
          {formatTimeLeft(Math.max(0, clock.left))}
        </span>
      )}
      {!clock.online && (
        <span title="You're offline: the time shown may be out of date">
          <WifiOff aria-hidden className="size-3.5" />
          <span className="sr-only">Offline</span>
        </span>
      )}
      <span className="sr-only" aria-live="polite">
        {announcement(clock.left, over)}
      </span>
    </div>
  );
}
