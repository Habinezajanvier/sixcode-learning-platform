import { ChevronDown } from "lucide-react";
import { cn } from "./utils";

interface SelectProps extends Omit<React.ComponentProps<"select">, "size"> {
  /** `sm` fits toolbars; the default matches `Input`. */
  size?: "default" | "sm";
}

/**
 * A styled native `<select>`: the platform picker on mobile, full keyboard and
 * screen-reader support, and it works with react-hook-form's `register`. Pass
 * `<option>`s as children.
 */
export function Select({
  className,
  children,
  size = "default",
  ...props
}: SelectProps) {
  return (
    <div data-slot="select" className={cn("relative w-full", className)}>
      <select
        className={cn(
          "flex w-full min-w-0 cursor-pointer appearance-none border",
          size === "sm"
            ? "h-8 rounded-md py-1 pr-8 pl-2.5 text-sm"
            : "h-11 rounded-lg py-2.5 pr-10 pl-4 md:text-sm",
          "border-border bg-input-background text-foreground",
          "transition-[color,border-color] outline-none focus-visible:border-ring",
          "aria-invalid:border-destructive",
          "disabled:cursor-not-allowed disabled:opacity-50",
        )}
        {...props}
      >
        {children}
      </select>
      <ChevronDown
        aria-hidden
        className={cn(
          "pointer-events-none absolute top-1/2 -translate-y-1/2 text-muted-foreground",
          size === "sm" ? "right-2.5 size-3.5" : "right-3.5 size-4",
        )}
      />
    </div>
  );
}
