import { cn } from "./utils";
import type { StatusBadgeProps, StatusTone } from "./types/status-badge";

const TONES: Record<StatusTone, { badge: string; dot: string }> = {
  neutral: {
    badge: "border-border text-muted-foreground",
    dot: "bg-muted-foreground",
  },
  active: {
    badge: "border-brand/40 text-brand",
    dot: "bg-brand motion-safe:animate-pulse",
  },
  info: { badge: "border-info/40 text-info", dot: "bg-info" },
  success: { badge: "border-success/40 text-success", dot: "bg-success" },
  warning: { badge: "border-warning/40 text-warning", dot: "bg-warning" },
  error: {
    badge: "border-destructive/40 text-destructive",
    dot: "bg-destructive",
  },
};

/** A status as a dot and a label, e.g. a submission that is "Running" or "Accepted". */
export function StatusBadge({ tone, label, className }: StatusBadgeProps) {
  const styles = TONES[tone];

  return (
    <span
      data-slot="status-badge"
      data-tone={tone}
      className={cn(
        "inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
        styles.badge,
        className,
      )}
    >
      <span aria-hidden className={cn("size-1.5 rounded-full", styles.dot)} />
      {label}
    </span>
  );
}
