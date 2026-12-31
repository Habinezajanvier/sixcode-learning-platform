import { Typography } from "@/app/components/ui/typography";
import {
  EXECUTION_ISSUE_TITLES,
  formatDuration,
  formatMemory,
  runOutput,
  testExecutionIssue,
} from "@/app/lib/submissionExecution";

const block =
  "max-h-48 overflow-auto rounded-md bg-muted p-2 font-mono text-xs whitespace-pre-wrap wrap-break-word";

interface RunOutputProps {
  test: ITestFeedback;
  /** The test's place among the attempt's tests, from 1. */
  number: number;
}

/** What the server's run of one visible test produced: output, errors and measurements. */
export function RunOutput({ test, number }: RunOutputProps) {
  const { execution } = test;
  const output = runOutput(test.actual);
  const issue = testExecutionIssue(test.failureReason);
  // A measurement the provider didn't report shows as a dash, never as zero.
  const metrics = [
    { label: "Exit code", value: execution?.exitCode?.toString() ?? null },
    {
      label: "Time",
      value:
        execution?.timeMs == null ? null : formatDuration(execution.timeMs),
    },
    {
      label: "Memory",
      value:
        execution?.memoryKb == null ? null : formatMemory(execution.memoryKb),
    },
  ];
  const name = `Test ${number}${test.title ? `: ${test.title}` : ""}`;

  return (
    <section aria-label={name} className="space-y-2 rounded-lg border p-3">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <Typography variant="label" as="h4" className="min-w-0 flex-1">
          {name}
        </Typography>
        <Typography
          variant="caption"
          className={issue ? "text-destructive" : undefined}
        >
          {issue ? EXECUTION_ISSUE_TITLES[issue] : "Ran to the end"}
        </Typography>
      </div>
      <dl className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
        {metrics.map(({ label, value }) => (
          <div key={label} className="flex gap-1">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="font-mono tabular-nums">{value ?? "—"}</dd>
          </div>
        ))}
      </dl>
      {output ? (
        <div>
          <Typography variant="caption" as="p">
            {output.kind === "value" ? "Returned" : "Output"}
          </Typography>
          {output.text ? (
            <pre className={block}>{output.text}</pre>
          ) : (
            <Typography variant="caption" as="p" className="italic">
              Printed nothing.
            </Typography>
          )}
        </div>
      ) : (
        !test.stderr && (
          <Typography variant="caption" as="p">
            {issue
              ? "The run stopped before it finished, so there's no output to show."
              : "No output was recorded for this test."}
          </Typography>
        )
      )}
      {test.stderr && (
        <div>
          <Typography variant="caption" as="p">
            Error output
          </Typography>
          <pre className={`${block} text-destructive`}>{test.stderr}</pre>
        </div>
      )}
    </section>
  );
}
