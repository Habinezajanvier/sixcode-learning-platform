import type { ReactNode } from "react";
import type { ColumnDef } from "./types";

/** Resolves a column's content for one row, falling back to its `accessorKey`. */
export function renderCell<TData>(
  column: ColumnDef<TData>,
  row: TData,
  rowIndex: number,
): ReactNode {
  if (column.cell) return column.cell(row, rowIndex);
  if (column.accessorKey == null) return null;
  return String((row as Record<string, unknown>)[column.accessorKey] ?? "");
}
