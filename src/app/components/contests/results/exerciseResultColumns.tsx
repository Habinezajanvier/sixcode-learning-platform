import { Link } from "react-router";
import type { ColumnDef } from "@/app/components/ui/data-table";
import { exercisePointsText } from "@/app/lib/contest";
import { scoreText } from "@/app/lib/contestResults";
import { formatDateTime, timeAgo } from "@/app/lib/format";
import { learnPaths } from "@/app/lib/learning";

export interface ExerciseResultRow {
  contestId: string;
  exercise: IContestExercise;
  /** The learner's best on it, from their line of the leaderboard. */
  best: IContestStanding["exercises"][number] | undefined;
  /** Whether the learner may still open it to review their work. */
  canOpen: boolean;
}

export const exerciseResultColumns: ColumnDef<ExerciseResultRow>[] = [
  {
    id: "exercise",
    header: "Exercise",
    className: "min-w-48 flex-1",
    mobileRole: "title",
    cell: ({ contestId, exercise, canOpen }) =>
      canOpen ? (
        <Link
          to={learnPaths.contestExercise(contestId, exercise.id)}
          className="font-medium hover:underline"
        >
          {exercise.exercise.title}
        </Link>
      ) : (
        <span className="font-medium">{exercise.exercise.title}</span>
      ),
  },
  {
    id: "best",
    header: "Your best",
    className: "w-36",
    cell: ({ exercise, best }) =>
      best && best.attempts > 0 ? (
        scoreText(best.score, exercise.maximumScore)
      ) : (
        <span className="text-muted-foreground">Not attempted</span>
      ),
  },
  {
    id: "worth",
    header: "Worth",
    className: "w-32",
    cell: ({ exercise }) => exercisePointsText(exercise),
  },
  {
    id: "attempts",
    header: "Submissions",
    className: "w-28",
    cell: ({ best }) => best?.attempts ?? 0,
  },
  {
    id: "achievedAt",
    header: "Best reached",
    className: "w-36",
    cell: ({ best }) =>
      best?.achievedAt ? (
        <time
          dateTime={best.achievedAt}
          title={formatDateTime(best.achievedAt)}
        >
          {timeAgo(best.achievedAt)}
        </time>
      ) : (
        "—"
      ),
  },
];
