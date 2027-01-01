import { Card, CardContent } from "@/app/components/ui/card";
import { Typography } from "@/app/components/ui/typography";
import { useContestClock } from "@/app/hooks/contestClock.hooks";
import {
  formatTimeLeft,
  milestoneText,
  movesStatus,
} from "@/app/lib/contestSchedule";
import { formatDateTime } from "@/app/lib/format";

/**
 * Counts down to the contest's next milestone. When one passes, the status still waits
 * for the backend, which the page asks again; until then this says so.
 */
export function ContestCountdown({ contest }: { contest: IContestDetail }) {
  const { milestone, left, passed, online } = useContestClock(contest);

  if (!milestone) {
    if (contest.status !== "ended") return null;
    return (
      <Card role="region" aria-label="Contest clock">
        <CardContent className="space-y-1 pt-6">
          <Typography variant="label" as="h2">
            Results pending
          </Typography>
          <Typography variant="small" className="text-muted-foreground">
            Final results appear once every submission is scored.
          </Typography>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card role="region" aria-labelledby="contest-countdown">
      <CardContent className="space-y-1 pt-6">
        <Typography variant="label" as="h2" id="contest-countdown">
          {milestoneText(milestone.kind, passed)}
        </Typography>
        {!passed && (
          <p className="font-mono text-2xl tabular-nums">
            {formatTimeLeft(left)}
          </p>
        )}
        <Typography variant="small" className="text-muted-foreground">
          <time dateTime={milestone.at}>{formatDateTime(milestone.at)}</time>
        </Typography>
        {passed && movesStatus(milestone.kind) && online && (
          <Typography variant="small" className="text-muted-foreground">
            Checking for the latest status…
          </Typography>
        )}
        {!online && (
          <Typography variant="small" className="text-warning">
            You're offline. The time shown may be out of date.
          </Typography>
        )}
      </CardContent>
    </Card>
  );
}
