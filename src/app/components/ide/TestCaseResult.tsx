import { StatusBadge } from "@/app/components/ui/status-badge";
import { Typography } from "@/app/components/ui/typography";
import { runOutput } from "@/app/lib/submissionExecution";
import {
  expectedText,
  invocationText,
  testMarksText,
  testName,
  testResultStatus,
} from "@/app/lib/assessment";
import { TestCaseData } from "./TestCaseData";

interface TestCaseResultProps {
  test: ITestFeedback;
  /** The test's place among the attempt's tests, from 1. */
  number: number;
}

export function TestCaseResult({ test, number }: TestCaseResultProps) {
  const status = testResultStatus(test);
  const marks = testMarksText(test);
  const name = testName(test, number);
  // Hidden tests never show their data, even if a response were to carry it.
  const call =
    !test.isHidden && test.invocation ? invocationText(test.invocation) : null;
  const input = !test.isHidden ? test.input : null;
  const expected = !test.isHidden ? expectedText(test.expected) : null;

  return (
    <li aria-label={name} className="space-y-2 rounded-lg border p-3">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <Typography
          variant="small"
          as="h4"
          className="min-w-0 flex-1 font-medium"
        >
          {name}
        </Typography>
        {marks && (
          <Typography variant="caption" className="font-mono tabular-nums">
            {marks}
          </Typography>
        )}
        <StatusBadge tone={status.tone} label={status.label} />
      </div>
      {test.message && (
        <Typography variant="caption" as="p">
          {test.message}
        </Typography>
      )}
      {test.isHidden ? (
        <Typography variant="caption" as="p" className="italic">
          Its input and expected result stay private.
        </Typography>
      ) : (
        <TestCaseData
          call={call}
          input={input}
          expected={expected}
          actual={runOutput(test.actual)}
          compare={test.failureReason === "wrong_answer"}
        />
      )}
    </li>
  );
}
