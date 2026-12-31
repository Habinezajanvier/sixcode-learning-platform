import { ClipboardCheck, MonitorPlay } from "lucide-react";
import { EmptyState } from "@/app/components/ui/empty-state";
import { ErrorState } from "@/app/components/ui/error-state";
import { Skeleton } from "@/app/components/ui/skeleton";
import type { WorkspaceSubmission } from "@/app/hooks/exerciseSubmission.hooks";
import { SubmissionSummary } from "./SubmissionSummary";

interface SubmissionResultsProps {
  submission: WorkspaceSubmission;
  maxScore: number;
}

/** The assessment side of the IDE: the attempt on show, never Run's output. */
export function SubmissionResults({
  submission,
  maxScore,
}: SubmissionResultsProps) {
  const { browserOnly, hasAttempt, history, submission: attempt } = submission;

  if (browserOnly) {
    return (
      <EmptyState
        icon={MonitorPlay}
        title="Checked in your browser"
        description="This language runs in your browser, so it isn't submitted for marks. Use Run to check your work."
        className="m-4"
      />
    );
  }
  if (!hasAttempt) {
    if (history.isPending) return <Skeleton className="m-4 h-24" />;
    if (history.isError) {
      return (
        <ErrorState
          error={history.error}
          entity="submissions"
          onRetry={() => void history.refetch()}
          className="m-4"
        />
      );
    }
    return (
      <EmptyState
        icon={ClipboardCheck}
        title="No submissions yet"
        description={`Submit to have your code executed and assessed on the server. Your marks out of ${maxScore} appear here, apart from Run's console output.`}
        className="m-4"
      />
    );
  }
  if (attempt.isPending) return <Skeleton className="m-4 h-24" />;
  if (!attempt.data) {
    return (
      <ErrorState
        error={attempt.error}
        entity="submission"
        onRetry={() => void attempt.refetch()}
        className="m-4"
      />
    );
  }
  return (
    <SubmissionSummary
      submission={attempt.data}
      refreshFailed={attempt.isError}
    />
  );
}
