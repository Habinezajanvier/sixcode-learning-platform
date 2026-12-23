import { ChevronDown } from "lucide-react";
import { cn } from "./utils";

/**
 * A styled native `<select>`: the platform picker on mobile, full keyboard and
 * screen-reader support, and it works with react-hook-form's `register`. Pass
 * `<option>`s as children.
 */
export function Select({
  className,
  children,
  ...props
}: React.ComponentProps<"select">) {
  return (
    <div data-slot="select" className={cn("relative w-full", className)}>
      <select
        className={cn(
          "flex h-11 w-full min-w-0 cursor-pointer appearance-none rounded-lg border py-2.5 pr-10 pl-4",
          "border-border bg-input-background text-foreground",
          "transition-[color,border-color] outline-none focus-visible:border-ring",
          "aria-invalid:border-destructive",
          "disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
        )}
        {...props}
      >
        {children}
      </select>
      <ChevronDown
        aria-hidden
        className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-muted-foreground"
      />
    </div>
  );
}
