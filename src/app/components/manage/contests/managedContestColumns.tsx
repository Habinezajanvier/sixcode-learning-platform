import { Link } from "react-router";
import { Badge } from "@/app/components/ui/badge";
import type { ColumnDef } from "@/app/components/ui/data-table";
import { StatusBadge } from "@/app/components/ui/status-badge";
import { contestStatus } from "@/app/lib/contest";
import { formatDateTime } from "@/app/lib/format";
import { learnPaths } from "@/app/lib/learning";

export const managedContestColumns: ColumnDef<IContest>[] = [
  {
    id: "title",
    header: "Contest",
    className: "min-w-56 flex-1",
    mobileRole: "title",
    cell: (row) => (
      <Link
        to={learnPaths.manageContest(row.id)}
        className="font-medium hover:underline"
      >
        {row.title}
      </Link>
    ),
  },
  {
    id: "status",
    header: "Status",
    className: "w-40",
    mobileRole: "badge",
    cell: (row) => <StatusBadge {...contestStatus(row.status)} />,
  },
  {
    id: "startAt",
    header: "Starts",
    className: "w-48",
    cell: (row) => (
      <time dateTime={row.startAt}>{formatDateTime(row.startAt)}</time>
    ),
  },
  {
    id: "visibility",
    header: "Visibility",
    className: "w-28",
    cell: (row) => (
      <Badge variant="outline">
        {row.visibility === "private" ? "Private" : "Public"}
      </Badge>
    ),
  },
];
