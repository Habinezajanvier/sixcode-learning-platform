import { ChevronDown } from "lucide-react";
import { cn } from "@/app/components/ui/utils";
import type { DataTableFilterButtonProps } from "./types";

export function DataTableFilterButton({
  label,
  icon,
  isDropdown = false,
  active = false,
  className,
  ...props
}: DataTableFilterButtonProps) {
  return (
    <button
      type="button"
      className={cn(
        "flex cursor-pointer items-center gap-2 rounded-full border border-border px-4 py-2 text-sm font-medium whitespace-nowrap transition-colors",
        active
          ? "border-brand bg-secondary text-secondary-foreground"
          : "text-foreground hover:bg-muted/50",
        className,
      )}
      {...props}
    >
      {icon}
      {label}
      {isDropdown && (
        <ChevronDown className="-mr-1 size-4 text-muted-foreground" />
      )}
    </button>
  );
}
