import { ErrorState } from "@/app/components/ui/error-state";
import { Skeleton } from "@/app/components/ui/skeleton";
import { Typography } from "@/app/components/ui/typography";
import { useSubmissionResults } from "@/app/hooks/submissions.hooks";
import { AssessmentResultRow } from "./AssessmentResultRow";

/**
 * Every assessment of one attempt, when it was assessed more than once. Earlier
 * results stay listed; only the current one counts.
 */
export function AssessmentHistory({ id }: { id: string }) {
  const results = useSubmissionResults(id);

  if (results.isPending) return <Skeleton className="mx-4 mb-4 h-16" />;
  if (results.isError) {
    return (
      <ErrorState
        error={results.error}
        entity="assessment history"
        onRetry={() => void results.refetch()}
        className="mx-4 mb-4"
      />
    );
  }
  if (results.data.length < 2) return null;

  return (
    <section
      aria-labelledby="assessment-history-heading"
      className="space-y-2 px-4 pb-4"
    >
      <Typography variant="label" as="h3" id="assessment-history-heading">
        Assessment history
      </Typography>
      <Typography variant="caption" as="p">
        This attempt was assessed {results.data.length} times. Your marks come
        from the current assessment.
      </Typography>
      <ol className="divide-y rounded-lg border">
        {results.data.map((result, index) => (
          <AssessmentResultRow
            key={result.id}
            result={result}
            number={index + 1}
          />
        ))}
      </ol>
    </section>
  );
}
