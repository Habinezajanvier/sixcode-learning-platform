import { Alert } from "@/app/components/ui/alert";
import { Typography } from "@/app/components/ui/typography";
import {
  executionIssues,
  type ExecutionIssue,
} from "@/app/lib/submissionExecution";

const ISSUES: Record<
  Exclude<ExecutionIssue, "infrastructure">,
  { title: string; description: string }
> = {
  compilation_error: {
    title: "Compilation error",
    description: "Your code didn't compile on the server, so it couldn't run.",
  },
  runtime_error: {
    title: "Runtime error",
    description: "Your program stopped with an error",
  },
  time_limit: {
    title: "Time limit exceeded",
    description: "Your program ran out of time",
  },
  memory_limit: {
    title: "Memory limit exceeded",
    description: "Your program used more memory than it's allowed",
  },
  output_limit: {
    title: "Too much output",
    description: "Your program printed more than it's allowed",
  },
};

const inTests = (tests: number | null) =>
  tests ? ` in ${tests} ${tests === 1 ? "test" : "tests"}.` : ".";

interface ExecutionIssuesProps {
  submission: ISubmissionDetail;
}

/**
 * What went wrong while the server ran the code. A platform problem is shown on its
 * own, in the warning tone, and never as a fault in the learner's code.
 */
export function ExecutionIssues({ submission }: ExecutionIssuesProps) {
  const issues = executionIssues(submission);
  if (!issues.length) return null;
  const { assessment } = submission;
  const platform = issues.some(({ issue }) => issue === "infrastructure");
  const own = issues.filter(({ issue }) => issue !== "infrastructure");

  return (
    <>
      {platform && (
        <Alert variant="warning" title="Platform problem">
          {assessment?.status === "error" && assessment.message
            ? assessment.message
            : "Something went wrong on the platform while checking this submission. It says nothing about your code; submit again."}
        </Alert>
      )}
      {own.length > 0 && (
        <section aria-label="Problems running your code" className="space-y-2">
          <ul className="space-y-2">
            {own.map(({ issue, tests }) => {
              const copy = ISSUES[issue as keyof typeof ISSUES];
              return (
                <li
                  key={issue}
                  className="rounded-lg border border-destructive/40 p-3"
                >
                  <Typography
                    variant="label"
                    as="p"
                    className="text-destructive"
                  >
                    {copy.title}
                  </Typography>
                  <Typography variant="small" as="p">
                    {issue === "compilation_error"
                      ? copy.description
                      : copy.description + inTests(tests)}
                  </Typography>
                </li>
              );
            })}
          </ul>
          {assessment?.compileOutput && (
            <pre
              aria-label="Compiler output"
              className="max-h-48 overflow-auto rounded-lg bg-muted p-3 font-mono text-xs whitespace-pre-wrap"
            >
              {assessment.compileOutput}
            </pre>
          )}
        </section>
      )}
    </>
  );
}
