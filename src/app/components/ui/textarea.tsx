import { cn } from "./utils";

/** Multi-line counterpart of `<Input>`, styled to match it; grows with its content. */
export function Textarea({
  className,
  ...props
}: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex field-sizing-content min-h-24 w-full min-w-0 rounded-lg border px-4 py-2.5",
        "border-border bg-input-background text-foreground",
        "placeholder:text-muted-foreground/60",
        "transition-[color,border-color] outline-none focus-visible:border-ring",
        "aria-invalid:border-destructive",
        "disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
        className,
      )}
      {...props}
    />
  );
}
