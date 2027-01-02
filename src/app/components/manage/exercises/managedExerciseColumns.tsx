import { Link } from "react-router";
import { Badge } from "@/app/components/ui/badge";
import type { ColumnDef } from "@/app/components/ui/data-table";
import { StatusBadge } from "@/app/components/ui/status-badge";
import { publicationStatus } from "@/app/lib/content";
import { languageNames, learnPaths } from "@/app/lib/learning";
import { ManagedExerciseLink } from "./ManagedExerciseLink";

export const managedExerciseColumns: ColumnDef<IExerciseListItem>[] = [
  {
    id: "title",
    header: "Exercise",
    className: "min-w-56 flex-1",
    mobileRole: "title",
    cell: (row) => <ManagedExerciseLink exercise={row} />,
  },
  {
    id: "status",
    header: "Status",
    className: "w-32",
    mobileRole: "badge",
    cell: (row) => <StatusBadge {...publicationStatus(row.status)} />,
  },
  {
    id: "module",
    header: "Module",
    className: "min-w-48 flex-1",
    cell: (row) => (
      <div>
        <div>{row.module.title}</div>
        <Link
          to={learnPaths.manageCourse(row.module.course.id)}
          className="text-xs text-muted-foreground hover:underline"
        >
          {row.module.course.title}
        </Link>
      </div>
    ),
  },
  {
    id: "languages",
    header: "Languages",
    className: "w-40",
    cell: (row) =>
      languageNames(row.languages.map((l) => l.language)).join(", ") || "None",
  },
  {
    id: "visibility",
    header: "Appears in",
    className: "w-36",
    cell: (row) => (
      <Badge variant="outline">
        {row.visibility === "contest_only"
          ? "Contests only"
          : "Practice catalog"}
      </Badge>
    ),
  },
];
