import { SampleDataBadge } from "@/app/components/dashboard/SampleDataBadge";
import { CompletionMeter } from "@/app/components/learning/CompletionMeter";
import { StatusBadge } from "@/app/components/ui/status-badge";
import { Typography } from "@/app/components/ui/typography";
import { progressStatus } from "@/app/lib/progress";

const PATH: IProgressSummary = {
  totalLessons: 12,
  completedLessons: 7,
  totalExercises: 6,
  passedExercises: 4,
  percentage: 61,
};

const COURSES: { title: string; progress: IProgressSummary }[] = [
  {
    title: "HTML & CSS Basics",
    progress: {
      totalLessons: 5,
      completedLessons: 5,
      totalExercises: 1,
      passedExercises: 1,
      percentage: 100,
    },
  },
  {
    title: "JavaScript Essentials",
    progress: {
      totalLessons: 7,
      completedLessons: 2,
      totalExercises: 5,
      passedExercises: 3,
      percentage: 42,
    },
  },
];

const RESULTS = [
  { title: "Say hello", marks: "3/3", passed: true },
  { title: "FizzBuzz", marks: "2/3", passed: false },
];

/** A sample learning path's progress, as the Progress page shows it. */
export function ProgressPreview() {
  return (
    <div
      role="group"
      aria-label="Sample learning progress"
      className="overflow-hidden rounded-2xl border bg-card shadow-xl"
    >
      <div className="space-y-4 border-b p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Typography variant="label" as="p" className="text-base">
            Frontend Foundations
          </Typography>
          <SampleDataBadge />
        </div>
        <CompletionMeter progress={PATH} name="Sample path" />
      </div>
      <ul className="divide-y">
        {COURSES.map(({ title, progress }) => (
          <li key={title} className="space-y-3 px-5 py-4 sm:px-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Typography variant="label">{title}</Typography>
              {/* The info blue is too light for small text on the light theme's card. */}
              <StatusBadge
                {...progressStatus(progress)}
                className="text-foreground"
              />
            </div>
            <CompletionMeter progress={progress} name={title} />
          </li>
        ))}
      </ul>
      <div className="border-t bg-muted/30 px-5 py-4 sm:px-6">
        <Typography variant="caption" as="p">
          Exercise results
        </Typography>
        <ul className="mt-2 space-y-2.5">
          {RESULTS.map(({ title, marks, passed }) => (
            <li key={title} className="flex items-center gap-3 text-sm">
              <span className="min-w-0 flex-1">{title}</span>
              <span className="font-mono text-xs text-muted-foreground tabular-nums">
                {marks}
              </span>
              <StatusBadge
                tone={passed ? "success" : "error"}
                label={passed ? "Passed" : "Not passed"}
              />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
