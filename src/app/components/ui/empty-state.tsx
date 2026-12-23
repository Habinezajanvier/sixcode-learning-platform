import { SearchX } from "lucide-react";
import { Typography } from "./typography";
import { cn } from "./utils";
import type { EmptyStateProps } from "./types/empty-state";

export function EmptyState({
  title,
  description,
  icon: Icon = SearchX,
  action,
  className,
  role,
}: EmptyStateProps) {
  return (
    <div
      data-slot="empty-state"
      role={role}
      className={cn(
        "flex flex-col items-center justify-center rounded-2xl border border-dashed border-border px-6 py-16 text-center",
        className,
      )}
    >
      <div className="relative flex size-24 items-center justify-center">
        <div
          className="absolute inset-0 rounded-full border border-dashed border-border"
          aria-hidden
        />
        <div
          className="absolute inset-3 rounded-full bg-brand-mint/15"
          aria-hidden
        />
        <Icon className="relative size-8 text-brand" />
      </div>

      <Typography variant="h4" className="mt-6">
        {title}
      </Typography>
      {description && (
        <Typography
          variant="small"
          className="mt-2 max-w-sm text-muted-foreground"
        >
          {description}
        </Typography>
      )}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
