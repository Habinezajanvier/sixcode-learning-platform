import type { DataTablePaginationConfig } from "./data-table/types";
import { Pagination } from "./pagination";

/** Page controls from a list's pagination settings; nothing when there are none. */
export function ListPagination({
  pagination,
}: {
  pagination?: DataTablePaginationConfig;
}) {
  if (!pagination) return null;
  return (
    <Pagination
      currentPage={pagination.page}
      totalPages={Math.ceil(pagination.total / pagination.pageSize)}
      totalItems={pagination.total}
      itemsPerPage={pagination.pageSize}
      onPageChange={pagination.onPageChange}
      onItemsPerPageChange={pagination.onPageSizeChange}
      pageSizeOptions={pagination.pageSizeOptions}
    />
  );
}
