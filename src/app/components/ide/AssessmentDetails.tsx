import { Alert } from "@/app/components/ui/alert";
import { Progress } from "@/app/components/ui/progress";
import { Typography } from "@/app/components/ui/typography";
import { gradingView, isReviewed, testSummaryText } from "@/app/lib/assessment";
import { timeAgo } from "@/app/lib/format";
import { AssessmentFeedback } from "./AssessmentFeedback";

interface AssessmentDetailsProps {
  assessment: IAssessmentFeedback;
}

/** An assessment's marks, grading and feedback, all as the backend gives them. */
export function AssessmentDetails({ assessment }: AssessmentDetailsProps) {
  const { score, maxScore, percentage, evaluatedAt, tests, status } =
    assessment;
  const grading = gradingView(assessment);
  const reviewed = isReviewed(assessment);
  const showsProgress = status === "pending" || status === "awaiting_review";

  return (
    <>
      <dl className="grid grid-cols-[auto_1fr] items-baseline gap-x-4 gap-y-1 text-sm">
        <dt className="text-muted-foreground">Marks</dt>
        <dd className="space-y-1">
          {score === null ? (
            "Not available yet"
          ) : (
            <span className="font-mono tabular-nums">
              {score}/{maxScore}
              {percentage !== null && ` (${percentage}%)`}
            </span>
          )}
          {percentage !== null && (
            <Progress
              value={percentage}
              label="Marks earned"
              className="max-w-48"
            />
          )}
        </dd>
        <dt className="text-muted-foreground">Grading</dt>
        <dd>{grading.name}</dd>
        {tests && (
          <>
            <dt className="text-muted-foreground">Tests</dt>
            <dd>{testSummaryText(tests)}</dd>
          </>
        )}
        {evaluatedAt && (
          <>
            <dt className="text-muted-foreground">
              {reviewed ? "Reviewed" : "Assessed"}
            </dt>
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
      <Typography variant="caption" as="p">
        {grading.description}
      </Typography>
      {/* Failures are worded under the execution section; this is the backend's progress note. */}
      {showsProgress && assessment.message && (
        <Alert variant="info">{assessment.message}</Alert>
      )}
      {assessment.feedback && (
        <AssessmentFeedback text={assessment.feedback} reviewed={reviewed} />
      )}
    </>
  );
}
