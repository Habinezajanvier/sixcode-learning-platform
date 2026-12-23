import { CheckCircle2, Circle } from "lucide-react";
import { Link } from "react-router";
import { Typography } from "@/app/components/ui/typography";
import { cn } from "@/app/components/ui/utils";
import { learnPaths, type ICourseOutline } from "@/app/lib/learning";
import { CompletionMeter } from "./CompletionMeter";

interface CourseSidebarProps {
  outline: ICourseOutline;
  completed: Set<string>;
  progress?: IProgressSummary;
  activeLessonId: string;
}

export function CourseSidebar({
  outline,
  completed,
  progress,
  activeLessonId,
}: CourseSidebarProps) {
  return (
    <nav aria-label="Course outline" className="space-y-6">
      <div className="space-y-3">
        <Link
          to={learnPaths.course(outline.id)}
          className="block font-semibold text-foreground hover:text-brand"
        >
          {outline.title}
        </Link>
        {progress && <CompletionMeter progress={progress} />}
      </div>
      {outline.modules.map((module) => (
        <div key={module.id} className="space-y-2">
          <Typography variant="overline" className="font-mono">
            {module.title}
          </Typography>
          <ul className="space-y-0.5">
            {module.lessons.map((lesson) => {
              const isActive = lesson.id === activeLessonId;
              const isDone = completed.has(lesson.id);
              const Icon = isDone ? CheckCircle2 : Circle;
              return (
                <li key={lesson.id}>
                  <Link
                    to={learnPaths.lesson(outline.id, lesson.id)}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      "flex items-center gap-2 rounded-lg px-2.5 py-2 text-sm transition-colors",
                      isActive
                        ? "bg-accent font-medium text-accent-foreground"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground",
                    )}
                  >
                    <Icon
                      className={cn("size-4 shrink-0", isDone && "text-brand")}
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
