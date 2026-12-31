import { Typography } from "@/app/components/ui/typography";
import {
  executionDurationMs,
  formatDuration,
} from "@/app/lib/submissionExecution";
import { RunOutput } from "./RunOutput";

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

interface ExecutionResultsProps {
  submission: ISubmissionDetail;
}

/**
 * What the server's runs produced, for the tests the backend lets the learner see.
 * Hidden tests stay hidden: only their number is mentioned.
 */
export function ExecutionResults({ submission }: ExecutionResultsProps) {
  const { assessment } = submission;
  const duration = executionDurationMs(submission.execution);
  const tests = assessment?.testCases ?? [];
  // Only detailed feedback carries a run (the `execution` key), and never for hidden tests.
  const runs = tests
    .map((test, index) => ({ test, number: index + 1 }))
    .filter(
      ({ test }) =>
        !test.isHidden && test.status !== "skipped" && "execution" in test,
    );
  const hidden = tests.filter((test) => test.isHidden).length;
  if (duration === null && !assessment) return null;

  return (
    <section aria-label="Run results" className="space-y-2">
      <Typography variant="label" as="h3">
        Run results
      </Typography>
      {duration !== null && (
        <Typography variant="small" as="p">
          The server ran your code in {formatDuration(duration)}.
        </Typography>
      )}
      {assessment && runs.length === 0 && (
        <Typography variant="small" as="p" className="text-muted-foreground">
          {tests.length > 0 && hidden === tests.length
            ? `Your code ran against ${plural(hidden, "hidden test")}; their output stays private.`
            : "This exercise doesn't show learners what each test printed."}
        </Typography>
      )}
      {runs.map(({ test, number }) => (
        <RunOutput key={number} test={test} number={number} />
      ))}
      {runs.length > 0 && hidden > 0 && (
        <Typography variant="caption" as="p">
          {plural(hidden, "hidden test")} also ran; their output stays private.
        </Typography>
      )}
    </section>
  );
}
