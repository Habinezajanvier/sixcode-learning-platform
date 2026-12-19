import { useEffect, useRef } from "react";
import { ChevronsUpDown, ChevronUp, ChevronDown } from "lucide-react";
import { cn } from "@/app/components/ui/utils";
import { Skeleton } from "@/app/components/ui/skeleton";
import { renderCell } from "./render-cell";
import type { ColumnDef, DataTableGridProps, DataTableSort } from "./types";

function SortIcon({
  column,
  activeSort,
}: {
  column: string;
  activeSort: DataTableSort | null;
}) {
  if (!activeSort || activeSort.column !== column) {
    return (
      <ChevronsUpDown className="size-3 shrink-0 text-muted-foreground/50" />
    );
  }
  return activeSort.direction === "asc" ? (
    <ChevronUp className="size-3 shrink-0" />
  ) : (
    <ChevronDown className="size-3 shrink-0" />
  );
}

function GridSkeleton<TData>({
  columns,
  selectable,
  rows = 5,
}: {
  columns: ColumnDef<TData>[];
  selectable?: boolean;
  rows?: number;
}) {
  return (
    <>
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="flex min-h-[64px] items-center border-b border-border last:border-b-0"
        >
          {selectable && (
            <div className="flex w-10 shrink-0 items-center justify-center px-4 py-3">
              <Skeleton className="size-4 rounded" />
            </div>
          )}
          {columns.map((col) => (
            <div
              key={col.id}
              className={cn(
                "flex-1 px-4 py-3",
                col.isAction && "flex-none border-l border-border",
                col.className,
              )}
            >
              <Skeleton className="h-4 w-3/4" />
            </div>
          ))}
        </div>
      ))}
    </>
  );
}

/** Column-per-cell table layout. Replaced by `DataTableCards` below the `md` breakpoint. */
export function DataTableGrid<TData>({
  columns,
  rows,
  isLoading,
  selectable,
  selectedIndices,
  onToggleRow,
  onRowClick,
  activeSort,
  onSort,
  allSelected,
  someSelected,
  onToggleAll,
}: DataTableGridProps<TData>) {
  const headerCheckboxRef = useRef<HTMLInputElement>(null);

  // `indeterminate` exists only as a DOM property, never as an attribute.
  useEffect(() => {
    if (headerCheckboxRef.current) {
      headerCheckboxRef.current.indeterminate = someSelected;
    }
  }, [someSelected]);

  return (
    <div className="hidden overflow-x-auto rounded-2xl border border-border md:block">
      <div className="min-w-max bg-surface px-0.5 pb-0.5">
        <div className="flex h-9 items-center" role="row">
          {selectable && (
            <div className="flex w-10 shrink-0 items-center justify-center px-4 py-2.5">
              <input
                ref={headerCheckboxRef}
                type="checkbox"
                checked={allSelected}
                onChange={onToggleAll}
                className="size-4 cursor-pointer rounded accent-primary"
                aria-label="Select all rows"
              />
            </div>
          )}
          {columns.map((col) => (
            <div
              key={col.id}
              role="columnheader"
              aria-sort={
                activeSort?.column === col.id
                  ? activeSort.direction === "asc"
                    ? "ascending"
                    : "descending"
                  : undefined
              }
              onClick={() => col.sortable && onSort(col.id)}
              className={cn(
                "flex items-center gap-1 px-4 py-2.5",
                col.sortable &&
                  "cursor-pointer select-none hover:text-foreground",
                col.isAction && "justify-center border-l border-border",
                col.className,
                col.headerClassName,
              )}
            >
              <span className="text-[11px] leading-none font-medium text-muted-foreground">
                {col.header}
              </span>
              {col.sortable && (
                <SortIcon column={col.id} activeSort={activeSort} />
              )}
            </div>
          ))}
        </div>

        <div
          className="overflow-hidden rounded-[14px] border border-border bg-card"
          role="table"
        >
          {isLoading ? (
            <GridSkeleton columns={columns} selectable={selectable} />
          ) : (
            rows.map((row, rowIndex) => (
              <div
                key={rowIndex}
                role="row"
                onClick={() => onRowClick?.(row)}
                className={cn(
                  "flex items-center border-b border-border last:border-b-0",
                  onRowClick &&
                    "cursor-pointer transition-colors hover:bg-muted/30",
                  selectable && selectedIndices.has(rowIndex) && "bg-accent",
                )}
              >
                {selectable && (
                  <div
                    className="flex w-10 shrink-0 items-center justify-center px-4 py-3"
                    onClick={(e) => onToggleRow(rowIndex, e)}
                  >
                    <input
                      type="checkbox"
                      checked={selectedIndices.has(rowIndex)}
                      onChange={() => {}}
                      className="size-4 cursor-pointer rounded accent-primary"
                      aria-label={`Select row ${rowIndex + 1}`}
                    />
                  </div>
                )}
                {columns.map((col) => (
                  <div
                    key={col.id}
                    role="cell"
                    className={cn(
                      "flex items-center px-4 py-3 text-sm text-foreground",
                      col.isAction && "justify-center border-l border-border",
                      col.className,
                    )}
                  >
                    {renderCell(col, row, rowIndex)}
                  </div>
                ))}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
