import { CheckCircle2, Circle, CircleDot } from "lucide-react";
import { cn } from "@/app/components/ui/utils";
import { lessonStatus } from "@/app/lib/progress";

const ICONS = {
  completed: CheckCircle2,
  in_progress: CircleDot,
} as const;

interface LessonStatusIconProps {
  status: LessonProgressStatus | undefined;
  className?: string;
}

export function LessonStatusIcon({ status, className }: LessonStatusIconProps) {
  const Icon = status ? ICONS[status] : Circle;
  return (
    <Icon
      role="img"
      aria-label={lessonStatus(status).label}
      className={cn(
        "size-5 shrink-0",
        status ? "text-brand" : "text-muted-foreground/60",
        className,
      )}
    />
  );
}
