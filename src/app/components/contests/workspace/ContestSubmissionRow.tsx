import { ChevronRight } from "lucide-react";
import { StatusBadge } from "@/app/components/ui/status-badge";
import { Typography } from "@/app/components/ui/typography";
import { contestEntryStatus } from "@/app/lib/contest";
import { timeAgo } from "@/app/lib/format";

interface ContestSubmissionRowProps {
  entry: IContestSubmission;
  onInspect: (submissionId: string) => void;
}

/** One contest attempt: when, the points it earned, and whether it counted. */
export function ContestSubmissionRow({
  entry,
  onInspect,
}: ContestSubmissionRowProps) {
  const status = contestEntryStatus(entry.status);
  const max = entry.contestExercise?.maximumScore;

  return (
    <li>
      <button
        type="button"
        data-submission={entry.submissionId}
        onClick={() => onInspect(entry.submissionId)}
        className="flex w-full flex-wrap items-center gap-x-3 gap-y-1 px-4 py-3 text-left hover:bg-muted/50 focus-visible:bg-muted/50 focus-visible:outline-none"
      >
        <span className="min-w-0 flex-1">
          <Typography variant="label" as="span" className="block">
            Attempt {entry.attemptNumber}
          </Typography>
          <Typography variant="caption" as="span" className="block">
            <time
              dateTime={entry.submittedAt}
              title={new Date(entry.submittedAt).toLocaleString()}
            >
              {timeAgo(entry.submittedAt)}
            </time>
          </Typography>
        </span>
        <Typography
          variant="small"
          as="span"
          className="font-mono tabular-nums"
        >
          {entry.score === null ? (
            <span className="font-sans text-muted-foreground">
              No points yet
            </span>
          ) : (
            `${entry.score}${max === undefined ? "" : `/${max}`} points`
          )}
        </Typography>
        <StatusBadge tone={status.tone} label={status.label} />
        <ChevronRight aria-hidden className="size-4 text-muted-foreground" />
      </button>
    </li>
  );
}
