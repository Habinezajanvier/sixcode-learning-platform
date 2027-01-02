import { cn } from "../utils";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "flex h-11 w-full min-w-0 rounded-lg border px-4 py-2.5",
        "border-border bg-input-background text-foreground dark:scheme-dark",
        "placeholder:text-muted-foreground/60",
        "selection:bg-primary selection:text-primary-foreground",
        "transition-[color,border-color] outline-none",
        "focus-visible:border-ring",
        "aria-invalid:border-destructive",
        "file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground",
        "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
        "md:text-sm",
        className,
      )}
      {...props}
    />
  );
}

export { Input };
