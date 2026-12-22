import { MoreHorizontal } from "lucide-react";
import { Badge } from "@/app/components/ui/badge";
import { Button } from "@/app/components/ui/button";
import type { ColumnDef } from "@/app/components/ui/data-table";
import { Progress } from "@/app/components/ui/progress";
import type { StubLearner } from "@/stubs/learners";

const STATUS_VARIANT = {
  active: "default",
  paused: "outline",
  completed: "ink",
} as const;

export const learnerColumns: ColumnDef<StubLearner>[] = [
  {
    id: "name",
    header: "Learner",
    accessorKey: "name",
    sortable: true,
    className: "min-w-56 flex-1",
    cell: (row) => (
      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-foreground">
          {row.name}
        </p>
        <p className="truncate text-xs text-muted-foreground">{row.email}</p>
      </div>
    ),
  },
  {
    id: "track",
    header: "Track",
    accessorKey: "track",
    sortable: true,
    className: "w-36",
  },
  {
    id: "progress",
    header: "Progress",
    accessorKey: "progress",
    sortable: true,
    className: "w-44",
    cell: (row) => (
      <div className="flex w-full items-center gap-2">
        <Progress
          value={row.progress}
          label={`${row.name}'s progress`}
          className="flex-1"
        />
        <span className="w-9 text-right font-mono text-xs">
          {row.progress}%
        </span>
      </div>
    ),
  },
  {
    id: "status",
    header: "Status",
    accessorKey: "status",
    className: "w-32",
    mobileRole: "badge",
    cell: (row) => (
      <Badge variant={STATUS_VARIANT[row.status]} className="capitalize">
        {row.status}
      </Badge>
    ),
  },
  {
    id: "actions",
    header: "Actions",
    isAction: true,
    className: "w-20",
    cell: (row) => (
      <Button
        variant="ghost"
        size="icon"
        aria-label={`Actions for ${row.name}`}
        className="size-8"
      >
        <MoreHorizontal />
      </Button>
    ),
  },
];
