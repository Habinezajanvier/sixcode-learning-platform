import { Badge } from "@/app/components/ui/badge";
import { StatusBadge } from "@/app/components/ui/status-badge";
import { Typography } from "@/app/components/ui/typography";
import { timeAgo } from "@/app/lib/format";
import { languageLabel } from "@/app/lib/learning";
import { submissionStatus } from "@/app/lib/submission";

export function SubmissionRow({
  submission,
}: {
  submission: ISubmissionSummary;
}) {
  const { attemptNumber, executionProfile, score, maxScore, submittedAt } =
    submission;
  const status = submissionStatus(submission.status);

  return (
    <li className="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-3">
      <div className="min-w-0 flex-1">
        <Typography variant="label" as="p">
          Attempt {attemptNumber}
          {submission.context === "contest" && (
            <Badge variant="outline" className="ml-2">
              Contest
            </Badge>
          )}
        </Typography>
        <Typography variant="caption" as="p">
          {executionProfile &&
            `${languageLabel(executionProfile.language, executionProfile.languageVersion)} · `}
          <time
            dateTime={submittedAt}
            title={new Date(submittedAt).toLocaleString()}
          >
            {timeAgo(submittedAt)}
          </time>
        </Typography>
      </div>
      {score !== null && maxScore !== null && (
        <Typography variant="small" className="font-mono tabular-nums">
          {score}/{maxScore}
        </Typography>
      )}
      <StatusBadge tone={status.tone} label={status.label} />
    </li>
  );
}
