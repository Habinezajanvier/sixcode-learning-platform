import { useMemo, useState, type MouseEvent } from "react";
import { cn } from "@/app/components/ui/utils";
import { EmptyState } from "@/app/components/ui/empty-state";
import { Pagination } from "@/app/components/ui/pagination";
import { DataTableToolbar } from "./toolbar";
import { DataTableGrid } from "./grid";
import { DataTableCards } from "./cards";
import type { DataTableProps, DataTableSort } from "./types";

export function DataTable<TData>({
  columns,
  data,
  searchable,
  searchPlaceholder,
  searchValue,
  onSearchChange,
  title,
  leftSlot,
  filters,
  exportOptions,
  selectable,
  onSelectionChange,
  sortColumn,
  sortDirection,
  onSortChange,
  pagination,
  isLoading = false,
  emptyTitle = "No results found",
  emptyDescription,
  emptyState,
  onRowClick,
  className,
}: DataTableProps<TData>) {
  const [internalSort, setInternalSort] = useState<DataTableSort | null>(null);

  const activeSort = sortColumn
    ? { column: sortColumn, direction: sortDirection ?? "asc" }
    : internalSort;

  const handleSort = (colId: string) => {
    const nextDirection: "asc" | "desc" =
      activeSort?.column === colId && activeSort.direction === "asc"
        ? "desc"
        : "asc";
    if (onSortChange) {
      onSortChange(colId, nextDirection);
    } else {
      setInternalSort({ column: colId, direction: nextDirection });
    }
  };

  const displayData = useMemo(() => {
    if (!internalSort || onSortChange) return data;
    const col = columns.find((c) => c.id === internalSort.column);
    if (!col?.accessorKey) return data;
    const key = col.accessorKey;
    return [...data].sort((a, b) => {
      const aVal = (a as Record<string, unknown>)[key];
      const bVal = (b as Record<string, unknown>)[key];
      if (aVal === bVal) return 0;
      if (aVal == null) return 1;
      if (bVal == null) return -1;
      const cmp =
        typeof aVal === "number" && typeof bVal === "number"
          ? aVal - bVal
          : String(aVal) < String(bVal)
            ? -1
            : 1;
      return internalSort.direction === "asc" ? cmp : -cmp;
    });
  }, [data, internalSort, onSortChange, columns]);

  const [selectedIndices, setSelectedIndices] = useState<Set<number>>(
    new Set(),
  );

  // Indices point into the old rows, so a new page of data clears the selection
  // during render rather than after a stale frame.
  const [selectionData, setSelectionData] = useState(data);
  if (selectionData !== data) {
    setSelectionData(data);
    setSelectedIndices(new Set());
  }

  const allSelected =
    displayData.length > 0 && selectedIndices.size === displayData.length;
  const someSelected = selectedIndices.size > 0 && !allSelected;

  const emitSelection = (next: Set<number>) => {
    setSelectedIndices(next);
    onSelectionChange?.(
      Array.from(next),
      Array.from(next).map((i) => displayData[i]),
    );
  };

  const toggleAll = () =>
    emitSelection(
      allSelected ? new Set<number>() : new Set(displayData.map((_, i) => i)),
    );

  const toggleRow = (index: number, e: MouseEvent) => {
    e.stopPropagation();
    const next = new Set(selectedIndices);
    if (next.has(index)) next.delete(index);
    else next.add(index);
    emitSelection(next);
  };

  const showToolbar =
    (leftSlot && leftSlot.length > 0) ||
    searchable ||
    !!filters ||
    (exportOptions && exportOptions.length > 0);

  const isEmpty = !isLoading && displayData.length === 0;

  const rowsProps = {
    columns,
    rows: displayData,
    isLoading,
    selectable,
    selectedIndices,
    onToggleRow: toggleRow,
    onRowClick,
  };

  return (
    <div className={cn("space-y-4", className)}>
      {title && (
        <h3 className="text-lg font-semibold text-foreground">{title}</h3>
      )}

      {showToolbar && (
        <DataTableToolbar
          leftSlot={leftSlot}
          searchable={searchable}
          searchPlaceholder={searchPlaceholder}
          searchValue={searchValue}
          onSearchChange={onSearchChange}
          filters={filters}
          exportOptions={exportOptions}
        />
      )}

      {isEmpty ? (
        (emptyState ?? (
          <EmptyState title={emptyTitle} description={emptyDescription} />
        ))
      ) : (
        <>
          <DataTableGrid
            {...rowsProps}
            activeSort={activeSort}
            onSort={handleSort}
            allSelected={allSelected}
            someSelected={someSelected}
            onToggleAll={toggleAll}
          />
          <DataTableCards {...rowsProps} />
        </>
      )}

      {pagination && !isEmpty && (
        <Pagination
          currentPage={pagination.page}
          totalPages={Math.ceil(pagination.total / pagination.pageSize)}
          totalItems={pagination.total}
          itemsPerPage={pagination.pageSize}
          onPageChange={pagination.onPageChange}
          onItemsPerPageChange={pagination.onPageSizeChange}
          pageSizeOptions={pagination.pageSizeOptions}
        />
      )}
    </div>
  );
}
