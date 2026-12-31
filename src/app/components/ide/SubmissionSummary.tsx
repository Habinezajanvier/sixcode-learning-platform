import { useState } from "react";
import { Alert } from "@/app/components/ui/alert";
import { Button } from "@/app/components/ui/button";
import { ConfirmDialog } from "@/app/components/ui/confirm-dialog";
import { StatusBadge } from "@/app/components/ui/status-badge";
import { Typography } from "@/app/components/ui/typography";
import { useCancelSubmission } from "@/app/hooks/submissions.hooks";
import { timeAgo } from "@/app/lib/format";
import { languageLabel } from "@/app/lib/learning";
import { canCancelSubmission, submissionStatus } from "@/app/lib/submission";
import { ExecutionIssues } from "./ExecutionIssues";
import { ExecutionProgress } from "./ExecutionProgress";
import { ExecutionResults } from "./ExecutionResults";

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

      <ExecutionProgress submission={submission} />
      {canCancelSubmission(submission.status) && (
        <Button
          variant="neutral"
          size="sm"
          onClick={() => setConfirmingCancel(true)}
        >
          Cancel submission
        </Button>
      )}
      <ExecutionIssues submission={submission} />
      <ExecutionResults submission={submission} />

      {/* Failures are worded by ExecutionIssues; this is the backend's progress note. */}
      {assessment?.message &&
        (assessment.status === "pending" ||
          assessment.status === "awaiting_review") && (
          <Alert variant="info">{assessment.message}</Alert>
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
