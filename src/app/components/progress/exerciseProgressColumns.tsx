import type { ColumnDef } from "@/app/components/ui/data-table";
import { StatusBadge } from "@/app/components/ui/status-badge";
import { timeAgo } from "@/app/lib/format";
import { exerciseStatus } from "@/app/lib/progress";
import { ExerciseScoreCell } from "./ExerciseScoreCell";
import { ExerciseTitleCell } from "./ExerciseTitleCell";

export const exerciseProgressColumns: ColumnDef<IExerciseProgress>[] = [
  {
    id: "exercise",
    header: "Exercise",
    className: "min-w-56 flex-1",
    mobileRole: "title",
    cell: (row) => <ExerciseTitleCell exerciseId={row.exerciseId} />,
  },
  {
    id: "status",
    header: "Status",
    accessorKey: "status",
    sortable: true,
    className: "w-32",
    mobileRole: "badge",
    cell: (row) => {
      const status = exerciseStatus(row);
      return status && <StatusBadge {...status} />;
    },
  },
  {
    id: "attempts",
    header: "Attempts",
    accessorKey: "attempts",
    sortable: true,
    className: "w-28",
  },
  {
    id: "bestScore",
    header: "Best score",
    accessorKey: "bestScore",
    sortable: true,
    className: "w-32",
    cell: (row) => (
      <ExerciseScoreCell
        exerciseId={row.exerciseId}
        bestScore={row.bestScore}
      />
    ),
  },
  {
    id: "lastAttemptedAt",
    header: "Last attempt",
    accessorKey: "lastAttemptedAt",
    sortable: true,
    className: "w-40",
    cell: (row) => (row.lastAttemptedAt ? timeAgo(row.lastAttemptedAt) : "—"),
  },
];
