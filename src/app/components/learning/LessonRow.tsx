import { CheckCircle2, Circle, Code2 } from "lucide-react";
import { Link } from "react-router";
import { learnPaths } from "@/app/lib/learning";

interface LessonRowProps {
  courseSlug: string;
  lesson: ILessonSummary;
}

export function LessonRow({ courseSlug, lesson }: LessonRowProps) {
  const StatusIcon = lesson.completed ? CheckCircle2 : Circle;

  return (
    <li>
      <Link
        to={learnPaths.lesson(courseSlug, lesson.slug)}
        className="flex items-center gap-3 px-6 py-3.5 transition-colors hover:bg-muted/60"
      >
        <StatusIcon
          className={
            lesson.completed
              ? "size-5 shrink-0 text-brand"
              : "size-5 shrink-0 text-muted-foreground/60"
          }
          aria-label={lesson.completed ? "Completed" : "Not started"}
        />
        <span className="min-w-0 flex-1 truncate text-sm font-medium text-foreground">
          {lesson.title}
        </span>
        {lesson.exerciseCount > 0 && (
          <span className="hidden items-center gap-1 text-xs text-muted-foreground sm:inline-flex">
            <Code2 className="size-3.5" aria-hidden />
            {lesson.exerciseCount}
          </span>
        )}
        <span className="w-14 text-right font-mono text-xs text-muted-foreground">
          {lesson.durationMinutes} min
        </span>
      </Link>
    </li>
  );
}
