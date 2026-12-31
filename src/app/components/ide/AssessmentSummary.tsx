import { Alert } from "@/app/components/ui/alert";
import { StatusBadge } from "@/app/components/ui/status-badge";
import { Typography } from "@/app/components/ui/typography";
import {
  assessmentStatus,
  gradingStrategyText,
  testSummaryText,
} from "@/app/lib/assessment";
import { timeAgo } from "@/app/lib/format";
import { isSubmissionInProgress } from "@/app/lib/submission";

interface AssessmentSummaryProps {
  submission: ISubmissionDetail;
}

function pendingCopy(status: SubmissionStatus) {
  if (isSubmissionInProgress(status)) {
    return "Your marks appear here once your code has run.";
  }
  if (status === "cancelled")
    return "This submission was cancelled before it was assessed.";
  if (status === "failed") {
    return "This submission couldn't be assessed because of a platform problem.";
  }
  return "No assessment has been recorded for this submission yet.";
}

export function AssessmentSummary({ submission }: AssessmentSummaryProps) {
  const { assessment } = submission;

  return (
    <section aria-labelledby="assessment-heading" className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <Typography
          variant="label"
          as="h3"
          id="assessment-heading"
          className="flex-1"
        >
          Assessment
        </Typography>
        {assessment && <AssessmentBadge assessment={assessment} />}
      </div>
      {assessment ? (
        <AssessmentDetails assessment={assessment} />
      ) : (
        <Typography variant="caption" as="p">
          {pendingCopy(submission.status)}
        </Typography>
      )}
    </section>
  );
}

function AssessmentBadge({ assessment }: { assessment: IAssessmentFeedback }) {
  const status = assessmentStatus(assessment);
  return <StatusBadge tone={status.tone} label={status.label} />;
}

function AssessmentDetails({
  assessment,
}: {
  assessment: IAssessmentFeedback;
}) {
  const { score, maxScore, percentage, evaluatedAt, tests, feedback } =
    assessment;
  const strategy = gradingStrategyText(assessment.gradingStrategy);
  const showsProgress =
    assessment.status === "pending" || assessment.status === "awaiting_review";

  return (
    <>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
        <dt className="text-muted-foreground">Marks</dt>
        <dd className="font-mono tabular-nums">
          {score === null ? (
            <span className="font-sans">Not available yet</span>
          ) : (
            <>
              {score}/{maxScore}
              {percentage !== null && ` (${percentage}%)`}
            </>
          )}
        </dd>
        {tests && (
          <>
            <dt className="text-muted-foreground">Tests</dt>
            <dd>{testSummaryText(tests)}</dd>
          </>
        )}
        {evaluatedAt && (
          <>
            <dt className="text-muted-foreground">Assessed</dt>
            <dd>
              <time
                dateTime={evaluatedAt}
                title={new Date(evaluatedAt).toLocaleString()}
              >
                {timeAgo(evaluatedAt)}
              </time>
            </dd>
          </>
        )}
      </dl>
      {strategy && (
        <Typography variant="caption" as="p">
          {strategy}
        </Typography>
      )}
      {/* Failures are worded under the execution section; this is the backend's progress note. */}
      {showsProgress && assessment.message && (
        <Alert variant="info">{assessment.message}</Alert>
      )}
      {score === null && assessment.status === "completed" && (
        <Typography variant="caption" as="p">
          Marks are released once a reviewer has assessed it.
        </Typography>
      )}
      {feedback && (
        <div
          aria-label="Feedback"
          role="note"
          className="rounded-md border p-3"
        >
          <Typography variant="small" as="p" className="whitespace-pre-wrap">
            {feedback}
          </Typography>
        </div>
      )}
    </>
  );
}
