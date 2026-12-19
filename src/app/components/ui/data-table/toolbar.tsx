import { Fragment } from "react";
import { Download, ChevronDown } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/app/components/ui/dropdown-menu";
import { SearchField } from "@/app/components/ui/search-field";
import type { DataTableToolbarProps } from "./types";

export function DataTableToolbar({
  leftSlot,
  searchable,
  searchPlaceholder = "Search...",
  searchValue = "",
  onSearchChange,
  filters,
  exportOptions,
}: DataTableToolbarProps) {
  const hasExport = exportOptions && exportOptions.length > 0;
  const hasRight = searchable || !!filters || hasExport;

  if (!leftSlot && !hasRight) return null;

  return (
    <div className="flex flex-col gap-3 md:flex-row md:items-center md:gap-4">
      {leftSlot && leftSlot.length > 0 && (
        <div className="-mx-1 flex min-w-0 items-center gap-4 overflow-x-auto px-1 py-0.5">
          {leftSlot.map((item, i) => (
            <Fragment key={i}>{item}</Fragment>
          ))}
        </div>
      )}

      {hasRight && (
        <div className="flex flex-wrap items-center gap-3 md:ml-auto md:flex-nowrap">
          {searchable && (
            <SearchField
              value={searchValue}
              onChange={(value) => onSearchChange?.(value)}
              placeholder={searchPlaceholder}
            />
          )}

          {filters}

          {hasExport && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="flex items-center gap-2 rounded-full border border-border py-2 pr-4 pl-3.5 text-sm font-medium text-foreground transition-colors outline-none hover:bg-muted/50 data-[state=open]:bg-muted/50"
                >
                  <Download className="size-4" />
                  Export
                  <ChevronDown className="size-3.5 text-muted-foreground" />
                </button>
              </DropdownMenuTrigger>

              <DropdownMenuContent
                align="end"
                sideOffset={6}
                className="w-52 rounded-xl p-1"
              >
                <DropdownMenuLabel className="px-2 py-1.5 text-xs font-medium text-muted-foreground">
                  Export As
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                {exportOptions.map((opt, i) => (
                  <DropdownMenuItem
                    key={i}
                    onSelect={opt.onExport}
                    className="flex cursor-pointer items-start gap-3 rounded-lg px-3 py-2.5 focus:bg-muted"
                  >
                    {opt.icon && (
                      <span className="mt-0.5 shrink-0 text-muted-foreground [&_svg]:size-4">
                        {opt.icon}
                      </span>
                    )}
                    <div className="flex flex-col gap-0.5">
                      <span className="text-sm leading-none font-medium text-foreground">
                        {opt.label}
                      </span>
                      {opt.description && (
                        <span className="text-xs leading-snug text-muted-foreground">
                          {opt.description}
                        </span>
                      )}
                    </div>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      )}
    </div>
  );
}
