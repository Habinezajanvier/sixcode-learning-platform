import { useState } from "react";
import { Alert } from "@/app/components/ui/alert";
import { Button } from "@/app/components/ui/button";
import { ConfirmDialog } from "@/app/components/ui/confirm-dialog";
import { Spinner } from "@/app/components/ui/spinner";
import { StatusBadge } from "@/app/components/ui/status-badge";
import { Typography } from "@/app/components/ui/typography";
import { useCancelSubmission } from "@/app/hooks/submissions.hooks";
import { timeAgo } from "@/app/lib/format";
import { languageLabel } from "@/app/lib/learning";
import {
  canCancelSubmission,
  isSubmissionInProgress,
  submissionStatus,
} from "@/app/lib/submission";

interface SubmissionSummaryProps {
  submission: ISubmissionDetail;
  /** The latest poll failed; what shows may be out of date. */
  refreshFailed: boolean;
}

export function SubmissionSummary({
  submission,
  refreshFailed,
}: SubmissionSummaryProps) {
  const [confirmingCancel, setConfirmingCancel] = useState(false);
  const cancel = useCancelSubmission();
  const { attemptNumber, executionProfile, submittedAt, assessment } =
    submission;
  const status = submissionStatus(submission.status);
  const inProgress = isSubmissionInProgress(submission.status);
  const score = assessment?.score ?? submission.score;
  const maxScore = assessment?.maxScore ?? submission.maxScore;

  return (
    <section aria-label="Latest submission" className="space-y-3 p-4">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <div className="min-w-0 flex-1">
          <Typography variant="label" as="h2">
            Attempt {attemptNumber}
          </Typography>
          <Typography variant="caption" as="p">
            {executionProfile &&
              `${languageLabel(executionProfile.language, executionProfile.languageVersion)} · `}
            Submitted{" "}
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
      </div>

      {inProgress && (
        <div className="flex flex-wrap items-center gap-3">
          <Typography
            variant="small"
            className="flex items-center gap-2 text-muted-foreground"
          >
            <Spinner decorative />
            Your code is being executed and assessed on the server.
          </Typography>
          {canCancelSubmission(submission.status) && (
            <Button
              variant="neutral"
              size="sm"
              onClick={() => setConfirmingCancel(true)}
            >
              Cancel submission
            </Button>
          )}
        </div>
      )}

      {assessment?.message && (
        <Alert variant={assessment.status === "error" ? "warning" : "info"}>
          {assessment.message}
        </Alert>
      )}
      {submission.status === "failed" && !assessment?.message && (
        <Alert variant="warning" title="This attempt couldn't be checked">
          A problem on the platform stopped it from being executed or assessed,
          so it says nothing about your code. Submit again.
        </Alert>
      )}
      {refreshFailed && (
        <Alert variant="warning">
          Couldn't refresh this submission's status. It updates again
          automatically.
        </Alert>
      )}

      <ConfirmDialog
        open={confirmingCancel}
        onOpenChange={setConfirmingCancel}
        title="Cancel this submission?"
        description="It stops being executed and won't be assessed. This can't be undone, but you can submit again."
        confirmLabel="Cancel submission"
        cancelLabel="Keep it"
        variant="destructive"
        onConfirm={() => cancel.mutateAsync(submission.id)}
      />
    </section>
  );
}
