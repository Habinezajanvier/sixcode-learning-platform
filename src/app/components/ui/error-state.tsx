import {
  FileQuestion,
  Lock,
  RotateCw,
  TriangleAlert,
  WifiOff,
  type LucideIcon,
} from "lucide-react";
import {
  apiErrorMessage,
  errorKind,
  type ErrorKind,
} from "@/app/lib/api/errorMessage";
import { Button } from "./button";
import { EmptyState } from "./empty-state";
import type { ErrorStateProps } from "./types/error-state";

interface Copy {
  icon: LucideIcon;
  title: string;
  description: string;
}

const copy = (kind: ErrorKind, entity: string, error: unknown): Copy => {
  switch (kind) {
    case "not_found":
      return {
        icon: FileQuestion,
        title: `This ${entity} doesn't exist`,
        description: "It may have been moved or removed.",
      };
    case "forbidden":
      return {
        icon: Lock,
        title: `You don't have access to this ${entity}`,
        description: "Ask an administrator if you think you should.",
      };
    case "offline":
      return {
        icon: WifiOff,
        title: "Can't reach the server",
        description: "Check your connection and try again.",
      };
    default:
      return {
        icon: TriangleAlert,
        title: `Couldn't load this ${entity}`,
        description: apiErrorMessage(error),
      };
  }
};

const RETRYABLE: ErrorKind[] = ["offline", "unknown"];

/** The inline replacement for content that failed to load — pair with `<EmptyState>` for "no data". */
export function ErrorState({
  error,
  entity = "page",
  onRetry,
  action,
  className,
}: ErrorStateProps) {
  const kind = errorKind(error);
  const { icon, title, description } = copy(kind, entity, error);
  const canRetry = !!onRetry && RETRYABLE.includes(kind);

  return (
    <EmptyState
      role="alert"
      icon={icon}
      title={title}
      description={description}
      className={className}
      action={
        (canRetry || action) && (
          <div className="flex flex-col gap-3 sm:flex-row">
            {canRetry && (
              <Button onClick={onRetry}>
                <RotateCw />
                Try again
              </Button>
            )}
            {action}
          </div>
        )
      }
    />
  );
}
