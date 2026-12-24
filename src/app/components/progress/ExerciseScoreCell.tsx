import { Typography } from "@/app/components/ui/typography";
import { useExercise } from "@/app/hooks/learning.hooks";

export function ExerciseScoreCell({
  exerciseId,
  bestScore,
}: {
  exerciseId: string;
  bestScore: number | null;
}) {
  const { data: exercise } = useExercise(exerciseId);

  if (bestScore === null) {
    return <span className="text-sm text-muted-foreground">—</span>;
  }
  return (
    <Typography variant="mono" className="text-xs">
      {bestScore}
      {exercise && `/${exercise.maxScore}`}
    </Typography>
  );
}
