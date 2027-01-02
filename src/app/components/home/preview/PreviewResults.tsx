import { Skeleton } from "@/app/components/ui/skeleton";
import { Typography } from "@/app/components/ui/typography";
import { PreviewTest } from "./PreviewTest";
import type { SampleAttempt } from "./sampleExercise";

interface PreviewResultsProps {
  attempt: SampleAttempt;
  assessing: boolean;
}

export function PreviewResults({ attempt, assessing }: PreviewResultsProps) {
  const { output, tests } = attempt;
  const passed = tests.filter((test) => test.status === "passed").length;

  return (
    <>
      <div className="border-b px-4 py-3">
        <Typography variant="caption" as="p">
          Output
        </Typography>
        {assessing ? (
          <Skeleton className="mt-1 h-6 w-32" />
        ) : (
          <pre className="mt-1 font-mono text-[13px] leading-6">{output}</pre>
        )}
      </div>
      <div className="flex items-baseline justify-between px-4 pt-3 pb-1">
        <Typography variant="caption">Tests</Typography>
        {!assessing && (
          <Typography variant="caption" className="tabular-nums">
            {passed} of {tests.length} passed
          </Typography>
        )}
      </div>
      {assessing ? (
        <div className="space-y-3 px-4 py-2">
          {tests.map((test) => (
            <Skeleton key={test.position} className="h-6" />
          ))}
        </div>
      ) : (
        <ol className="divide-y motion-safe:animate-in motion-safe:duration-300 motion-safe:fade-in">
          {tests.map((test, index) => (
            <PreviewTest key={test.position} test={test} number={index + 1} />
          ))}
        </ol>
      )}
    </>
  );
}
