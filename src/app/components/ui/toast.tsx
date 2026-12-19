import { CircleAlert, CircleCheck, CircleX, Info, X } from "lucide-react";
import { cn } from "@/app/components/ui/utils";
import type { ToastProps } from "@/app/components/ui/types/toast";

const icons = {
  success: CircleCheck,
  error: CircleX,
  info: Info,
  warning: CircleAlert,
} as const;

const iconColors = {
  success: "text-success",
  error: "text-destructive",
  info: "text-info",
  warning: "text-warning",
} as const;

function Toast({
  variant = "info",
  title,
  description,
  footer,
  link,
  onDismiss,
}: ToastProps) {
  const Icon = icons[variant];

  return (
    <div
      data-slot="toast"
      className="flex w-full items-start gap-3 rounded-xl border border-border bg-card px-4 py-3.5 text-card-foreground shadow-lg"
    >
      <Icon className={cn("mt-px size-5 shrink-0", iconColors[variant])} />

      <div className="min-w-0 flex-1">
        {title && (
          <p className="text-sm leading-snug font-semibold text-foreground">
            {title}
          </p>
        )}
        {description && (
          <p
            className={cn(
              "text-sm leading-snug",
              title ? "mt-1 text-muted-foreground" : "text-foreground",
            )}
          >
            {description}
          </p>
        )}
        {footer &&
          (link ? (
            // Toasts render outside the router tree, so navigation cannot use <Link>.
            <a
              href={link}
              className="mt-2 inline-block text-sm font-medium text-brand hover:underline"
            >
              {footer}
            </a>
          ) : (
            <p className="mt-2 text-sm font-medium text-muted-foreground">
              {footer}
            </p>
          ))}
      </div>

      {onDismiss && (
        <button
          type="button"
          aria-label="Dismiss"
          onClick={onDismiss}
          className="-my-0.5 -mr-1 shrink-0 cursor-pointer rounded-md p-1 text-muted-foreground transition-colors hover:bg-foreground/5 hover:text-foreground"
        >
          <X className="size-4" />
        </button>
      )}
    </div>
  );
}

export { Toast };
