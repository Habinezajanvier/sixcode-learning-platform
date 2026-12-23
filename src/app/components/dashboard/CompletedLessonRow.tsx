import { CheckCircle2 } from "lucide-react";
import { Link } from "react-router";
import { Skeleton } from "@/app/components/ui/skeleton";
import { Typography } from "@/app/components/ui/typography";
import { useLesson, useModule } from "@/app/hooks/learning.hooks";
import { errorKind } from "@/app/lib/api/errorMessage";
import { timeAgo } from "@/app/lib/format";
import { learnPaths } from "@/app/lib/learning";

export function CompletedLessonRow({ row }: { row: ILessonProgress }) {
  // Lesson URLs need the course; lessons know their module and modules their course.
  const { data: lesson, error, isPending } = useLesson(row.lessonId);
  const { data: module } = useModule(lesson?.moduleId);

  return (
    <li className="flex items-center gap-3 px-5 py-3.5">
      <CheckCircle2 className="size-5 shrink-0 text-brand" aria-hidden />
      <div className="min-w-0 flex-1">
        {isPending ? (
          <Skeleton className="h-4 w-48" />
        ) : !lesson ? (
          <span className="text-sm text-muted-foreground">
            {errorKind(error) === "not_found"
              ? "Lesson no longer available"
              : "Couldn't load this lesson"}
          </span>
        ) : module ? (
          <Link
            to={learnPaths.lesson(module.courseId, lesson.id)}
            className="block truncate text-sm font-medium text-foreground hover:text-brand"
          >
            {lesson.title}
          </Link>
        ) : (
          <span className="block truncate text-sm font-medium">
            {lesson.title}
          </span>
        )}
      </div>
      {row.completedAt && (
        <Typography variant="caption" className="shrink-0">
          {timeAgo(row.completedAt)}
        </Typography>
      )}
    </li>
  );
}
