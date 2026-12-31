import { StatusBadge } from "@/app/components/ui/status-badge";
import { Typography } from "@/app/components/ui/typography";
import { assessmentStatus } from "@/app/lib/assessment";
import { isSubmissionInProgress } from "@/app/lib/submission";
import { AssessmentDetails } from "./AssessmentDetails";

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
