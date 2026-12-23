import { Progress } from "@/app/components/ui/progress";
import { Typography } from "@/app/components/ui/typography";
import { pluralize } from "@/app/lib/learning";

interface CompletionMeterProps {
  /** Backend-computed totals; the percentage is shown as given, never recomputed. */
  progress: IProgressSummary;
  className?: string;
}

export function CompletionMeter({ progress, className }: CompletionMeterProps) {
  const {
    completedLessons,
    totalLessons,
    passedExercises,
    totalExercises,
    percentage,
  } = progress;

  return (
    <div className={className}>
      <div className="mb-2 flex items-baseline justify-between gap-2">
        <Typography variant="caption">
          {completedLessons}/{pluralize(totalLessons, "lesson")}
          {totalExercises > 0 &&
            ` · ${passedExercises}/${pluralize(totalExercises, "exercise")}`}
        </Typography>
        <Typography variant="mono" className="text-xs">
          {percentage}%
        </Typography>
      </div>
      <Progress value={percentage} label={`${percentage}% complete`} />
    </div>
  );
}
