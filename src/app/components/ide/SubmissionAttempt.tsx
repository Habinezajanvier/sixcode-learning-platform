import { useEffect, useRef } from "react";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/app/components/ui/button";
import { ErrorState } from "@/app/components/ui/error-state";
import { Skeleton } from "@/app/components/ui/skeleton";
import { useSubmission } from "@/app/hooks/submissions.hooks";
import { AssessmentHistory } from "./AssessmentHistory";
import { SubmissionSummary } from "./SubmissionSummary";

interface SubmissionAttemptProps {
  id: string;
  onBack: () => void;
}

/** One past attempt, in full and as it was assessed, opened from the history. */
export function SubmissionAttempt({ id, onBack }: SubmissionAttemptProps) {
  const attempt = useSubmission(id);
  const back = useRef<HTMLButtonElement>(null);
  useEffect(() => back.current?.focus(), []);

  return (
    <div>
      <div className="px-4 pt-3">
        <Button ref={back} variant="ghost" size="sm" onClick={onBack}>
          <ArrowLeft />
          All attempts
        </Button>
      </div>
      {attempt.isPending ? (
        <Skeleton className="m-4 h-32" />
      ) : !attempt.data ? (
        <ErrorState
          error={attempt.error}
          entity="submission"
          onRetry={() => void attempt.refetch()}
          className="m-4"
        />
      ) : (
        <>
          <SubmissionSummary
            submission={attempt.data}
            refreshFailed={attempt.isError}
            label={`Attempt ${attempt.data.attemptNumber}`}
          />
          <AssessmentHistory id={id} />
        </>
      )}
    </div>
  );
}
