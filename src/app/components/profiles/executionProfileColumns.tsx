import { Link } from "react-router";
import { Badge } from "@/app/components/ui/badge";
import type { ColumnDef } from "@/app/components/ui/data-table";
import { runtimeLabel } from "@/app/lib/executionProfile";
import { languageLabel, learnPaths } from "@/app/lib/learning";

export const executionProfileColumns: ColumnDef<IExecutionProfile>[] = [
  {
    id: "name",
    header: "Profile",
    className: "min-w-48 flex-1",
    mobileRole: "title",
    cell: (row) => (
      <Link
        to={learnPaths.executionProfile(row.id)}
        className="font-medium hover:underline"
      >
        {row.name}
      </Link>
    ),
  },
  {
    id: "runtime",
    header: "Runs on",
    className: "w-44",
    mobileRole: "badge",
    cell: (row) => (
      <Badge variant="outline">{runtimeLabel(row.runtimeType)}</Badge>
    ),
  },
  {
    id: "language",
    header: "Language",
    className: "w-40",
    cell: (row) => languageLabel(row.language, row.languageVersion),
  },
  {
    id: "limits",
    header: "Time · memory",
    className: "w-40 font-mono text-xs",
    cell: (row) => `${row.timeLimit} ms · ${row.memoryLimit} MB`,
  },
];
