import { Link } from "react-router";
import type { ColumnDef } from "@/app/components/ui/data-table";
import { StatusBadge } from "@/app/components/ui/status-badge";
import { publicationStatus } from "@/app/lib/content";
import { formatDateTime, timeAgo } from "@/app/lib/format";
import { learnPaths } from "@/app/lib/learning";

export const managedPathColumns: ColumnDef<ILearningPath>[] = [
  {
    id: "title",
    header: "Learning path",
    className: "min-w-56 flex-1",
    mobileRole: "title",
    cell: (row) => (
      <Link
        to={learnPaths.managePath(row.id)}
        className="font-medium hover:underline"
      >
        {row.title}
      </Link>
    ),
  },
  {
    id: "status",
    header: "Status",
    className: "w-32",
    mobileRole: "badge",
    cell: (row) => <StatusBadge {...publicationStatus(row.status)} />,
  },
  {
    id: "difficulty",
    header: "Difficulty",
    className: "w-32 capitalize",
    cell: (row) => row.difficulty,
  },
  {
    id: "updatedAt",
    header: "Last changed",
    className: "w-40",
    cell: (row) => (
      <time dateTime={row.updatedAt} title={formatDateTime(row.updatedAt)}>
        {timeAgo(row.updatedAt)}
      </time>
    ),
  },
];
