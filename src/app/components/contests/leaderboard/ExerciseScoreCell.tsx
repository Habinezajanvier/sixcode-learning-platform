import { formatDateTime } from "@/app/lib/format";

interface ExerciseScoreCellProps {
  score: IContestStanding["exercises"][number] | undefined;
}

/** A participant's best on one exercise, with the submissions counted and when it was reached. */
export function ExerciseScoreCell({ score }: ExerciseScoreCellProps) {
  if (!score || score.attempts === 0) {
    return <span className="text-muted-foreground">—</span>;
  }
  return (
    <span
      className="flex flex-col leading-tight"
      title={
        score.achievedAt
          ? `Reached ${formatDateTime(score.achievedAt)}`
          : undefined
      }
    >
      <span className="tabular-nums">{score.score}</span>
      <span className="text-xs text-muted-foreground">
        {score.attempts} {score.attempts === 1 ? "submission" : "submissions"}
      </span>
    </span>
  );
}
