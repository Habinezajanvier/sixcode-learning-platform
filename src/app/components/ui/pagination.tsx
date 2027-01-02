import { ArrowLeft, ArrowRight, ChevronDown } from "lucide-react";
import { cn } from "./utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./dropdown-menu";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
  onPageChange: (page: number) => void;
  /** Shows the page-size picker when provided; the handler also returns to the first page. */
  onItemsPerPageChange?: (items: number) => void;
  pageSizeOptions?: number[];
}

function getPageWindow(current: number, total: number): (number | "…")[] {
  if (total <= 5) return Array.from({ length: total }, (_, i) => i + 1);

  const pages: (number | "…")[] = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);

  if (start > 2) pages.push("…");
  for (let i = start; i <= end; i++) pages.push(i);
  if (end < total - 1) pages.push("…");
  pages.push(total);

  return pages;
}

export function Pagination({
  currentPage,
  totalPages,
  totalItems,
  itemsPerPage,
  onPageChange,
  onItemsPerPageChange,
  pageSizeOptions = [5, 10, 20, 50, 100],
}: PaginationProps) {
  const visibleCount = Math.max(
    0,
    Math.min(itemsPerPage, totalItems - (currentPage - 1) * itemsPerPage),
  );
  const pageWindow = getPageWindow(currentPage, totalPages);

  return (
    <div className="flex flex-col items-center gap-3 px-1 py-3 sm:flex-row sm:justify-between sm:gap-4">
      <p className="shrink-0 text-sm text-muted-foreground">
        Showing{" "}
        <span className="font-medium text-foreground">{visibleCount}</span> of{" "}
        <span className="font-medium text-foreground">
          {totalItems.toLocaleString()}
        </span>{" "}
        results
      </p>

      <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-3">
        {onItemsPerPageChange && (
          <div className="flex items-center gap-1.5">
            <span className="text-sm whitespace-nowrap text-muted-foreground">
              Items per page
            </span>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  aria-label={`Items per page: ${itemsPerPage}`}
                  className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-full border border-border px-3 text-sm font-medium text-foreground transition-colors outline-none hover:bg-muted/40 data-[state=open]:bg-muted/40"
                >
                  {itemsPerPage}
                  <ChevronDown className="size-3 shrink-0 text-muted-foreground" />
                </button>
              </DropdownMenuTrigger>

              <DropdownMenuContent
                align="start"
                sideOffset={6}
                className="min-w-[8rem] rounded-xl p-1"
              >
                <DropdownMenuLabel className="px-2 py-1.5 text-xs font-medium text-muted-foreground">
                  Rows per page
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuRadioGroup
                  value={itemsPerPage.toString()}
                  onValueChange={(val) => onItemsPerPageChange(Number(val))}
                >
                  {pageSizeOptions.map((n) => (
                    <DropdownMenuRadioItem
                      key={n}
                      value={n.toString()}
                      className="cursor-pointer rounded-lg"
                    >
                      {n} rows
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )}

        <div className="flex items-center gap-0.5">
          <button
            type="button"
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className="flex size-8 items-center justify-center rounded-full border border-border text-foreground transition-colors hover:bg-muted disabled:pointer-events-none disabled:opacity-40"
            aria-label="Previous page"
          >
            <ArrowLeft className="size-4" />
          </button>

          {pageWindow.map((entry, i) =>
            entry === "…" ? (
              <span
                key={`ellipsis-${i}`}
                className="flex size-8 items-center justify-center text-sm text-muted-foreground"
              >
                …
              </span>
            ) : (
              <button
                type="button"
                key={entry}
                onClick={() => onPageChange(entry)}
                className={cn(
                  "flex size-8 items-center justify-center rounded-full text-sm font-medium transition-colors",
                  entry === currentPage
                    ? "bg-primary text-primary-foreground"
                    : "text-foreground hover:bg-muted",
                )}
              >
                {entry}
              </button>
            ),
          )}

          <button
            type="button"
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage >= totalPages}
            className="flex size-8 items-center justify-center rounded-full border border-border text-foreground transition-colors hover:bg-muted disabled:pointer-events-none disabled:opacity-40"
            aria-label="Next page"
          >
            <ArrowRight className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
