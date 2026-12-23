import { Link } from "react-router";
import { Typography } from "@/app/components/ui/typography";
import { cn } from "@/app/components/ui/utils";
import { learnPaths, type ICourseOutline } from "@/app/lib/learning";
import { CompletionMeter } from "./CompletionMeter";
import { LessonStatusIcon } from "./LessonStatusIcon";

interface CourseSidebarProps {
  outline: ICourseOutline;
  statuses: Map<string, LessonProgressStatus>;
  progress?: ICourseProgress;
  activeLessonId: string;
  /** Runs when a link is followed, so a dialog holding the outline can close. */
  onNavigate?: () => void;
}

export function CourseSidebar({
  outline,
  statuses,
  progress,
  activeLessonId,
  onNavigate,
}: CourseSidebarProps) {
  const moduleProgress = (id: string) =>
    progress?.modules.find((module) => module.moduleId === id);

  return (
    <nav aria-label="Course outline" className="space-y-6">
      <div className="space-y-3">
        <Link
          to={learnPaths.course(outline.id)}
          onClick={onNavigate}
          className="block font-semibold text-foreground hover:text-brand"
        >
          {outline.title}
        </Link>
        {progress && <CompletionMeter progress={progress} />}
      </div>
      {outline.modules.map((module, index) => {
        const totals = moduleProgress(module.id);
        return (
          <div key={module.id} className="space-y-2">
            <div className="flex items-baseline justify-between gap-2">
              <Typography variant="overline" className="font-mono">
                {index + 1}. {module.title}
              </Typography>
              {totals && (
                <Typography variant="caption" className="shrink-0 font-mono">
                  {totals.completedLessons}/{totals.totalLessons}
                </Typography>
              )}
            </div>
            <ul className="space-y-0.5">
              {module.lessons.map((lesson) => {
                const isActive = lesson.id === activeLessonId;
                return (
                  <li key={lesson.id}>
                    <Link
                      to={learnPaths.lesson(outline.id, lesson.id)}
                      onClick={onNavigate}
                      aria-current={isActive ? "page" : undefined}
                      className={cn(
                        "flex items-center gap-2 rounded-lg px-2.5 py-2 text-sm transition-colors",
                        isActive
                          ? "bg-accent font-medium text-accent-foreground"
                          : "text-muted-foreground hover:bg-muted hover:text-foreground",
                      )}
                    >
                      <LessonStatusIcon
                        status={statuses.get(lesson.id)}
                        className="size-4"
                      />
                      <span className="truncate">{lesson.title}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </nav>
  );
}
