import { CircleAlert, CircleCheck, CircleX, Info, X } from "lucide-react";
import { Button } from "./button";
import { cn } from "./utils";
import type { AlertProps } from "./types/alert";

const variants = {
  info: "border-info/40 bg-info/5 [&_[data-slot=alert-icon]]:text-info",
  success:
    "border-success/40 bg-success/5 [&_[data-slot=alert-icon]]:text-success",
  warning:
    "border-warning/40 bg-warning/5 [&_[data-slot=alert-icon]]:text-warning",
  error:
    "border-destructive/40 bg-destructive/5 [&_[data-slot=alert-icon]]:text-destructive",
} as const;

const icons = {
  info: Info,
  success: CircleCheck,
  warning: CircleAlert,
  error: CircleX,
} as const;

/**
 * Inline message attached to a page or section — persistent, unlike a toast, and
 * not bound to a single field, unlike a `FieldHint`.
 */
function Alert({
  variant = "info",
  title,
  action,
  onDismiss,
  className,
  children,
  ...props
}: AlertProps) {
  const Icon = icons[variant];

  return (
    <div
      data-slot="alert"
      role={variant === "error" || variant === "warning" ? "alert" : "status"}
      className={cn(
        "flex items-start gap-3 rounded-xl border px-4 py-3.5",
        variants[variant],
        className,
      )}
      {...props}
    >
      <Icon data-slot="alert-icon" className="mt-px size-5 shrink-0" />

      <div className="min-w-0 flex-1">
        {title && (
          <p className="text-sm leading-snug font-semibold text-foreground">
            {title}
          </p>
        )}
        {children && (
          <div
            className={cn(
              "text-sm leading-snug",
              title ? "mt-1 text-muted-foreground" : "text-foreground",
            )}
          >
            {children}
          </div>
        )}
      </div>

      {action && <div className="shrink-0 self-center">{action}</div>}

      {onDismiss && (
        <Button
          variant="ghost"
          size="icon"
          aria-label="Dismiss"
          onClick={onDismiss}
          className="-my-1 size-7 shrink-0 text-muted-foreground enabled:hover:bg-foreground/5 enabled:hover:text-foreground"
        >
          <X className="size-4" />
        </Button>
      )}
    </div>
  );
}

export { Alert };
