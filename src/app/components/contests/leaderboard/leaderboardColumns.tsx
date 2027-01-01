import type { ColumnDef } from "@/app/components/ui/data-table";
import { formatDateTime, timeAgo } from "@/app/lib/format";
import { ExerciseScoreCell } from "./ExerciseScoreCell";
import { ParticipantCell } from "./ParticipantCell";

/**
 * The leaderboard's columns, one per contest exercise. Nothing here sorts or ranks:
 * rows keep the backend's order, and every figure is the backend's.
 */
export function leaderboardColumns(
  exercises: IContestExercise[],
  meId: string | undefined,
): ColumnDef<IContestStanding>[] {
  return [
    {
      id: "rank",
      header: "Rank",
      className: "w-16",
      mobileRole: "badge",
      cell: (row) => (
        <span className="font-mono tabular-nums">
          {row.rank === null ? "—" : `#${row.rank}`}
        </span>
      ),
    },
    {
      id: "participant",
      header: "Participant",
      className: "min-w-48 flex-1",
      mobileRole: "title",
      cell: (row) => (
        <ParticipantCell standing={row} isMe={row.participantId === meId} />
      ),
    },
    {
      id: "total",
      header: "Points",
      className: "w-24",
      cell: (row) => (
        <span className="font-semibold tabular-nums">{row.totalScore}</span>
      ),
    },
    ...exercises.map((exercise, index): ColumnDef<IContestStanding> => ({
      id: `exercise-${exercise.id}`,
      header: `${String.fromCharCode(65 + (index % 26))}. ${exercise.exercise.title}`,
      className: "w-32",
      cell: (row) => (
        <ExerciseScoreCell
          score={row.exercises.find((e) => e.contestExerciseId === exercise.id)}
        />
      ),
    })),
    {
      id: "solved",
      header: "Solved",
      className: "w-20",
      cell: (row) =>
        exercises.length
          ? `${row.exercisesCompleted} of ${exercises.length}`
          : row.exercisesCompleted,
    },
    {
      id: "lastImprovedAt",
      header: "Last improved",
      className: "w-36",
      cell: (row) =>
        row.lastImprovedAt ? (
          <time
            dateTime={row.lastImprovedAt}
            title={formatDateTime(row.lastImprovedAt)}
          >
            {timeAgo(row.lastImprovedAt)}
          </time>
        ) : (
          "—"
        ),
    },
  ];
}
