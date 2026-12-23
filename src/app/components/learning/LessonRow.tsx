import { CheckCircle2, Circle } from "lucide-react";
import { Link } from "react-router";
import { learnPaths } from "@/app/lib/learning";

interface LessonRowProps {
  courseId: string;
  lesson: ILessonSummary;
  completed: boolean;
}

export function LessonRow({ courseId, lesson, completed }: LessonRowProps) {
  const StatusIcon = completed ? CheckCircle2 : Circle;

  return (
    <li>
      <Link
        to={learnPaths.lesson(courseId, lesson.id)}
        className="flex items-center gap-3 px-6 py-3.5 transition-colors hover:bg-muted/60"
      >
        <StatusIcon
          className={
            completed
              ? "size-5 shrink-0 text-brand"
              : "size-5 shrink-0 text-muted-foreground/60"
          }
          aria-label={completed ? "Completed" : "Not completed"}
        />
        <span className="min-w-0 flex-1 truncate text-sm font-medium text-foreground">
          {lesson.title}
        </span>
        {lesson.estimatedDuration !== null && (
          <span className="w-14 text-right font-mono text-xs text-muted-foreground">
            {lesson.estimatedDuration} min
          </span>
        )}
      </Link>
    </li>
  );
}
