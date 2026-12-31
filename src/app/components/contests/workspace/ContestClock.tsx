import { useEffect, useState } from "react";
import { Timer } from "lucide-react";
import { formatCountdown } from "@/app/lib/contest";
import { formatDateTime } from "@/app/lib/format";

interface ContestClockProps {
  /** The learner's own deadline, from the backend. */
  deadlineAt: string;
  /** The backend's clock when the registration was read, and when it arrived here. */
  serverTime: string;
  receivedAt: number;
}

/**
 * Time left before the learner's deadline, counted against the backend's clock rather
 * than this device's. It only informs: the backend alone decides what is late.
 */
export function ContestClock({
  deadlineAt,
  serverTime,
  receivedAt,
}: ContestClockProps) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const offset = new Date(serverTime).getTime() - receivedAt;
  const left = new Date(deadlineAt).getTime() - (now + offset);

  return (
    <div
      className="flex items-center gap-1.5 rounded-md border px-2 py-1 font-mono text-xs tabular-nums"
      title={`Your time ends ${formatDateTime(deadlineAt)}`}
    >
      <Timer aria-hidden className="size-3.5" />
      {left > 0 ? (
        <span>
          <span className="sr-only">Time left: </span>
          {formatCountdown(left)}
        </span>
      ) : (
        <span>Time's up</span>
      )}
    </div>
  );
}
