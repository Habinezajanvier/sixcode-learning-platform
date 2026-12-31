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
import { AssessmentSummary } from "./AssessmentSummary";
import { TestCaseResults } from "./TestCaseResults";
import { ExecutionIssues } from "./ExecutionIssues";
import { ExecutionProgress } from "./ExecutionProgress";
import { ExecutionResults } from "./ExecutionResults";

interface SubmissionSummaryProps {
  submission: ISubmissionDetail;
  /** The latest poll failed; what shows may be out of date. */
  refreshFailed: boolean;
  /** The section's accessible name. */
  label?: string;
}

export function SubmissionSummary({
  submission,
  refreshFailed,
  label = "Latest submission",
}: SubmissionSummaryProps) {
  const [confirmingCancel, setConfirmingCancel] = useState(false);
  const cancel = useCancelSubmission();
  const { attemptNumber, executionProfile, submittedAt } = submission;
  const status = submissionStatus(submission.status);

  return (
    <section aria-label={label} className="space-y-3 p-4">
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
        <StatusBadge tone={status.tone} label={status.label} />
      </div>

      <AssessmentSummary submission={submission} />
      <TestCaseResults assessment={submission.assessment} />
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
