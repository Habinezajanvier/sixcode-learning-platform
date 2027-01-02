import { Check, ChevronRight, X } from "lucide-react";
import { TestCaseData } from "@/app/components/ide/TestCaseData";
import { Typography } from "@/app/components/ui/typography";
import {
  expectedText,
  invocationText,
  testName,
  testResultStatus,
} from "@/app/lib/assessment";
import { runOutput } from "@/app/lib/submissionExecution";

interface PreviewTestProps {
  test: ITestFeedback;
  number: number;
}

/** One test's verdict, opening to what it checked; a failed one starts open. */
export function PreviewTest({ test, number }: PreviewTestProps) {
  const passed = test.status === "passed";

  return (
    <li>
      <details open={!passed} className="group">
        <summary className="flex cursor-pointer list-none items-center gap-2.5 px-4 py-2.5 text-sm transition-colors outline-none hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset [&::-webkit-details-marker]:hidden">
          {passed ? (
            <Check aria-hidden className="size-4 shrink-0 text-success" />
          ) : (
            <X aria-hidden className="size-4 shrink-0 text-destructive" />
          )}
          <span className="min-w-0 flex-1">{testName(test, number)}</span>
          <span className="text-xs text-muted-foreground">
            {testResultStatus(test).label}
          </span>
          <ChevronRight
            aria-hidden
            className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-90 motion-reduce:transition-none"
          />
        </summary>
        <div className="px-4 pt-1 pb-4 pl-10">
          {test.isHidden ? (
            <Typography variant="caption" as="p">
              Its input and expected result stay private.
            </Typography>
          ) : (
            <TestCaseData
              call={test.invocation ? invocationText(test.invocation) : null}
              input={null}
              expected={expectedText(test.expected)}
              actual={runOutput(test.actual)}
              compare={test.failureReason === "wrong_answer"}
            />
          )}
        </div>
      </details>
    </li>
  );
}
