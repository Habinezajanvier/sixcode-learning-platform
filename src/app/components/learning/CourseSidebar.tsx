import { CheckCircle2, Circle } from "lucide-react";
import { Link } from "react-router";
import { Skeleton } from "@/app/components/ui/skeleton";
import { Typography } from "@/app/components/ui/typography";
import { cn } from "@/app/components/ui/utils";
import { useCourse } from "@/app/hooks/learning.hooks";
import { learnPaths } from "@/app/lib/learning";
import { CompletionMeter } from "./CompletionMeter";

interface CourseSidebarProps {
  courseSlug: string;
  activeLessonSlug: string;
}

export function CourseSidebar({
  courseSlug,
  activeLessonSlug,
}: CourseSidebarProps) {
  const { data: course } = useCourse(courseSlug);

  if (!course) return <Skeleton className="h-80 w-full rounded-xl" />;

  return (
    <nav aria-label="Course outline" className="space-y-6">
      <div className="space-y-3">
        <Link
          to={learnPaths.course(course.slug)}
          className="block font-semibold text-foreground hover:text-brand"
        >
          {course.title}
        </Link>
        <CompletionMeter
          completed={course.completedLessonCount}
          total={course.lessonCount}
        />
      </div>
      {course.modules.map((module) => (
        <div key={module.id} className="space-y-2">
          <Typography variant="overline" className="font-mono">
            {module.title}
          </Typography>
          <ul className="space-y-0.5">
            {module.lessons.map((lesson) => {
              const isActive = lesson.slug === activeLessonSlug;
              const Icon = lesson.completed ? CheckCircle2 : Circle;
              return (
                <li key={lesson.id}>
                  <Link
                    to={learnPaths.lesson(course.slug, lesson.slug)}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      "flex items-center gap-2 rounded-lg px-2.5 py-2 text-sm transition-colors",
                      isActive
                        ? "bg-accent font-medium text-accent-foreground"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground",
                    )}
                  >
                    <Icon
                      className={cn(
                        "size-4 shrink-0",
                        lesson.completed && "text-brand",
                      )}
                      aria-hidden
                    />
                    <span className="truncate">{lesson.title}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}
