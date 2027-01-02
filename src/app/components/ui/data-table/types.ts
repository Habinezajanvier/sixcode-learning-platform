import type { MouseEvent, ReactNode } from "react";

export interface ExportOption {
  label: string;
  description?: string;
  icon?: ReactNode;
  onExport: () => void;
}

export interface DataTableSort {
  column: string;
  direction: "asc" | "desc";
}

/** Where a column lands in the stacked card layout rendered below the `md` breakpoint. */
export type DataTableMobileRole =
  "title" | "badge" | "field" | "action" | "hidden";

export interface ColumnDef<TData> {
  id: string;
  header: string;
  accessorKey?: keyof TData & string;
  cell?: (row: TData, rowIndex: number) => ReactNode;
  sortable?: boolean;
  /** Applied to every cell in this column. Ignored by the card layout. */
  className?: string;
  headerClassName?: string;
  /** Separates the column with a left border — use for a trailing actions column. */
  isAction?: boolean;
  /**
   * Placement in the stacked card layout. Defaults to `action` for `isAction` columns,
   * `title` for the first column and `field` for everything else.
   */
  mobileRole?: DataTableMobileRole;
  /** Replaces `header` as the field label in the stacked card layout. */
  mobileLabel?: string;
}

export interface DataTablePaginationConfig {
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
  pageSizeOptions?: number[];
  /** Shows the page-size picker; the handler also returns to the first page. */
  onPageSizeChange?: (size: number) => void;
}

export interface DataTableProps<TData> {
  columns: ColumnDef<TData>[];
  data: TData[];
  searchable?: boolean;
  searchPlaceholder?: string;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  /** Rendered above the toolbar. */
  title?: string;
  /** Content on the left side of the toolbar, such as status tabs. */
  leftSlot?: ReactNode[];
  /** Filter buttons on the right side of the toolbar. */
  filters?: ReactNode;
  /** Entries of the toolbar's export menu; the menu is hidden when empty. */
  exportOptions?: ExportOption[];
  /** Controlled sort; when omitted the table sorts locally. */
  sortColumn?: string;
  sortDirection?: "asc" | "desc";
  onSortChange?: (column: string, direction: "asc" | "desc") => void;
  pagination?: DataTablePaginationConfig;
  isLoading?: boolean;
  /** Title of the default empty state. */
  emptyTitle?: string;
  /** Description of the default empty state. */
  emptyDescription?: string;
  /** Replaces the default empty state, rendered in place of the table when there are no rows. */
  emptyState?: ReactNode;
  /** Enables a managed checkbox column. Header checkbox selects / deselects all visible rows. */
  selectable?: boolean;
  onSelectionChange?: (indices: number[], rows: TData[]) => void;
  onRowClick?: (row: TData) => void;
  className?: string;
}

/** Shared by both row renderers — the desktop grid and the mobile card list. */
export interface DataTableRowsProps<TData> {
  columns: ColumnDef<TData>[];
  rows: TData[];
  isLoading?: boolean;
  selectable?: boolean;
  selectedIndices: Set<number>;
  onToggleRow: (index: number, event: MouseEvent) => void;
  onRowClick?: (row: TData) => void;
}

export interface DataTableGridProps<TData> extends DataTableRowsProps<TData> {
  activeSort: DataTableSort | null;
  onSort: (columnId: string) => void;
  allSelected: boolean;
  someSelected: boolean;
  onToggleAll: () => void;
}

export interface DataTableToolbarProps {
  leftSlot?: ReactNode[];
  searchable?: boolean;
  searchPlaceholder?: string;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  filters?: ReactNode;
  exportOptions?: ExportOption[];
}

/** Extends the native button props, ref included, so Radix `asChild` triggers can anchor to it. */
export interface DataTableFilterButtonProps extends React.ComponentProps<"button"> {
  label: string;
  icon?: ReactNode;
  /** Appends a chevron for dropdown triggers. */
  isDropdown?: boolean;
  active?: boolean;
}
