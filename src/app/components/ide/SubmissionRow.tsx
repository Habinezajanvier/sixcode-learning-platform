import { ChevronRight } from "lucide-react";
import { Badge } from "@/app/components/ui/badge";
import { StatusBadge } from "@/app/components/ui/status-badge";
import { Typography } from "@/app/components/ui/typography";
import { timeAgo } from "@/app/lib/format";
import { languageLabel } from "@/app/lib/learning";
import { submissionStatus } from "@/app/lib/submission";

interface SubmissionRowProps {
  submission: ISubmissionSummary;
  onInspect: (id: string) => void;
}

export function SubmissionRow({ submission, onInspect }: SubmissionRowProps) {
  const { attemptNumber, executionProfile, score, maxScore, submittedAt } =
    submission;
  const status = submissionStatus(submission.status);

  return (
    <li>
      <button
        type="button"
        data-submission={submission.id}
        onClick={() => onInspect(submission.id)}
        className="flex w-full flex-wrap items-center gap-x-3 gap-y-1 px-4 py-3 text-left hover:bg-muted/50 focus-visible:bg-muted/50 focus-visible:outline-none"
      >
        <span className="min-w-0 flex-1">
          <Typography variant="label" as="span" className="block">
            Attempt {attemptNumber}
            {submission.context === "contest" && (
              <Badge variant="outline" className="ml-2">
                Contest
              </Badge>
            )}
          </Typography>
          <Typography variant="caption" as="span" className="block">
            {executionProfile &&
              `${languageLabel(executionProfile.language, executionProfile.languageVersion)} · `}
            <time
              dateTime={submittedAt}
              title={new Date(submittedAt).toLocaleString()}
            >
              {timeAgo(submittedAt)}
            </time>
          </Typography>
        </span>
        <Typography
          variant="small"
          as="span"
          className="font-mono tabular-nums"
        >
          {score !== null && maxScore !== null ? (
            `${score}/${maxScore}`
          ) : (
            <span className="font-sans text-muted-foreground">
              No marks yet
            </span>
          )}
        </Typography>
        <StatusBadge tone={status.tone} label={status.label} />
        <ChevronRight aria-hidden className="size-4 text-muted-foreground" />
      </button>
    </li>
  );
}
