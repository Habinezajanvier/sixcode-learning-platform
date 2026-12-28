import { DifficultyBadge } from "@/app/components/learning/DifficultyBadge";
import { Badge } from "@/app/components/ui/badge";
import { StatusBadge } from "@/app/components/ui/status-badge";
import { Typography } from "@/app/components/ui/typography";
import { pluralize } from "@/app/lib/learning";
import { exerciseStatus } from "@/app/lib/progress";

interface ExerciseSummaryProps {
  exercise: IExerciseDetail;
  progress?: IExerciseProgress;
}

const seconds = (ms: number) =>
  ms % 1000 === 0 ? `${ms / 1000} s` : `${ms} ms`;

export function ExerciseSummary({ exercise, progress }: ExerciseSummaryProps) {
  const status = exerciseStatus(progress);
  const facts = [
    ["Marks", pluralize(exercise.maxScore, "mark")],
    ...(progress?.bestScore != null
      ? [["Your best", `${progress.bestScore}/${exercise.maxScore}`]]
      : []),
    ...(exercise.timeLimit !== null
      ? [["Time limit", seconds(exercise.timeLimit)]]
      : []),
    ...(exercise.memoryLimit !== null
      ? [["Memory limit", `${exercise.memoryLimit} MB`]]
      : []),
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <DifficultyBadge difficulty={exercise.difficulty} />
        <Badge variant="outline" className="capitalize">
          {exercise.exerciseType}
        </Badge>
        {status && <StatusBadge {...status} />}
      </div>
      <Typography variant="h4" as="h2">
        {exercise.title}
      </Typography>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
        {facts.map(([term, value]) => (
          <div key={term}>
            <dt className="text-xs text-muted-foreground">{term}</dt>
            <dd className="font-mono">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
