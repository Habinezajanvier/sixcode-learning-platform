import { Link } from "react-router";
import { Badge } from "@/app/components/ui/badge";
import { learnPaths } from "@/app/lib/learning";
import { LessonStatusIcon } from "./LessonStatusIcon";

interface LessonRowProps {
  courseId: string;
  lesson: ILessonSummary;
  status: LessonProgressStatus | undefined;
  /** Marks the lesson the learner should open next. */
  upNext?: boolean;
}

export function LessonRow({
  courseId,
  lesson,
  status,
  upNext,
}: LessonRowProps) {
  return (
    <li>
      <Link
        to={learnPaths.lesson(courseId, lesson.id)}
        className="flex items-center gap-3 px-6 py-3.5 transition-colors hover:bg-muted/60"
      >
        <LessonStatusIcon status={status} />
        <span className="min-w-0 flex-1 truncate text-sm font-medium text-foreground">
          {lesson.title}
        </span>
        {upNext && <Badge variant="secondary">Up next</Badge>}
        {lesson.estimatedDuration !== null && (
          <span className="w-14 text-right font-mono text-xs text-muted-foreground">
            {lesson.estimatedDuration} min
          </span>
        )}
      </Link>
    </li>
  );
}
