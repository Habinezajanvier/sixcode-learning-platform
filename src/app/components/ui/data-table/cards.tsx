import { Fragment, useMemo } from "react";
import { cn } from "@/app/components/ui/utils";
import { Skeleton } from "@/app/components/ui/skeleton";
import { renderCell } from "./render-cell";
import type {
  ColumnDef,
  DataTableMobileRole,
  DataTableRowsProps,
} from "./types";

function roleOf<TData>(
  column: ColumnDef<TData>,
  index: number,
): DataTableMobileRole {
  if (column.mobileRole) return column.mobileRole;
  if (column.isAction) return "action";
  return index === 0 ? "title" : "field";
}

function CardsSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex flex-col gap-3 p-4">
          <Skeleton className="h-5 w-16 rounded-full" />
          <Skeleton className="h-5 w-2/3" />
          <div className="grid grid-cols-2 gap-x-4 gap-y-3">
            {Array.from({ length: 4 }).map((__, j) => (
              <Skeleton key={j} className="h-8 w-full" />
            ))}
          </div>
        </div>
      ))}
    </>
  );
}

/** Stacked card layout used below the `md` breakpoint, where a wide grid cannot fit. */
export function DataTableCards<TData>({
  columns,
  rows,
  isLoading,
  selectable,
  selectedIndices,
  onToggleRow,
  onRowClick,
}: DataTableRowsProps<TData>) {
  const { titles, badges, actions, fields } = useMemo(() => {
    const groups = {
      titles: [] as ColumnDef<TData>[],
      badges: [] as ColumnDef<TData>[],
      actions: [] as ColumnDef<TData>[],
      fields: [] as ColumnDef<TData>[],
    };
    columns.forEach((column, index) => {
      switch (roleOf(column, index)) {
        case "title":
          groups.titles.push(column);
          break;
        case "badge":
          groups.badges.push(column);
          break;
        case "action":
          groups.actions.push(column);
          break;
        case "field":
          groups.fields.push(column);
          break;
      }
    });
    return groups;
  }, [columns]);

  const hasTopRow = selectable || badges.length > 0 || actions.length > 0;

  return (
    <div className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card md:hidden">
      {isLoading ? (
        <CardsSkeleton />
      ) : (
        rows.map((row, rowIndex) => (
          <div
            key={rowIndex}
            onClick={() => onRowClick?.(row)}
            className={cn(
              "flex flex-col gap-3 p-4",
              onRowClick &&
                "cursor-pointer transition-colors active:bg-muted/40",
              selectable && selectedIndices.has(rowIndex) && "bg-accent",
            )}
          >
            {hasTopRow && (
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  {selectable && (
                    <input
                      type="checkbox"
                      checked={selectedIndices.has(rowIndex)}
                      onClick={(e) => onToggleRow(rowIndex, e)}
                      onChange={() => {}}
                      className="size-4 shrink-0 cursor-pointer rounded accent-primary"
                      aria-label={`Select row ${rowIndex + 1}`}
                    />
                  )}
                  {badges.map((col) => (
                    <Fragment key={col.id}>
                      {renderCell(col, row, rowIndex)}
                    </Fragment>
                  ))}
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  {actions.map((col) => (
                    <Fragment key={col.id}>
                      {renderCell(col, row, rowIndex)}
                    </Fragment>
                  ))}
                </div>
              </div>
            )}

            {titles.map((col) => (
              <div key={col.id} className="min-w-0 text-base">
                {renderCell(col, row, rowIndex)}
              </div>
            ))}

            {fields.length > 0 && (
              <dl className="grid grid-cols-2 gap-x-4 gap-y-3">
                {fields.map((col, i) => (
                  <div
                    key={col.id}
                    className={cn(
                      "flex min-w-0 flex-col gap-1",
                      i % 2 === 1 && "items-end text-right",
                      i === fields.length - 1 &&
                        fields.length % 2 === 1 &&
                        "col-span-2",
                    )}
                  >
                    <dt className="text-[10px] leading-none font-medium tracking-wide text-muted-foreground uppercase">
                      {col.mobileLabel ?? col.header}
                    </dt>
                    <dd className="min-w-0 text-sm text-foreground">
                      {renderCell(col, row, rowIndex)}
                    </dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        ))
      )}
    </div>
  );
}
