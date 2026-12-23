import { ChevronDown } from "lucide-react";
import { useId, useState } from "react";
import { Card } from "@/app/components/ui/card";
import { Progress } from "@/app/components/ui/progress";
import { StatusBadge } from "@/app/components/ui/status-badge";
import { Typography } from "@/app/components/ui/typography";
import { cn } from "@/app/components/ui/utils";
import { pluralize, type IModuleOutline } from "@/app/lib/learning";
import { progressStatus } from "@/app/lib/progress";
import { LessonRow } from "./LessonRow";

interface ModuleCardProps {
  courseId: string;
  module: IModuleOutline;
  statuses: Map<string, LessonProgressStatus>;
  /** The backend's totals for this module, once course progress has loaded. */
  progress?: IProgressSummary;
  /** One-based module number within the course. */
  number: number;
  upNextId?: string;
}

export function ModuleCard({
  courseId,
  module,
  statuses,
  progress,
  number,
  upNextId,
}: ModuleCardProps) {
  const panelId = useId();
  const holdsUpNext = module.lessons.some((lesson) => lesson.id === upNextId);
  const finished = progress?.percentage === 100;
  // Finished modules start folded so the outline leads to what's left; the learner's toggle wins.
  const [toggled, setToggled] = useState<boolean>();
  const open = toggled ?? (!finished || holdsUpNext);

  return (
    <Card className="gap-0 overflow-hidden">
      <div className="relative flex items-start gap-4 px-6 py-5 transition-colors hover:bg-muted/40">
        <div className="min-w-0 flex-1 space-y-1">
          <Typography variant="overline" className="font-mono">
            Module {number}
          </Typography>
          <Typography variant="h4" as="h3">
            {/* The ::after layer stretches the button over the whole header. */}
            <button
              type="button"
              aria-expanded={open}
              aria-controls={panelId}
              onClick={() => setToggled(!open)}
              className="cursor-pointer text-left outline-none after:absolute after:inset-0 after:rounded-t-xl focus-visible:after:ring-[3px] focus-visible:after:ring-ring/50"
            >
              {module.title}
            </button>
          </Typography>
          {module.description && (
            <Typography variant="small" className="text-muted-foreground">
              {module.description}
            </Typography>
          )}
          {progress && (
            <div className="flex max-w-sm items-center gap-3 pt-2">
              <Progress
                value={progress.percentage}
                label={`${module.title}: ${progress.percentage}% complete`}
                className="flex-1"
              />
              <Typography variant="caption" className="shrink-0">
                {progress.completedLessons}/
                {pluralize(progress.totalLessons, "lesson")}
                {progress.totalExercises > 0 &&
                  ` · ${progress.passedExercises}/${pluralize(progress.totalExercises, "exercise")}`}
              </Typography>
            </div>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-3">
          {progress && <StatusBadge {...progressStatus(progress)} />}
          <ChevronDown
            aria-hidden
            className={cn(
              "size-5 text-muted-foreground transition-transform",
              open && "rotate-180",
            )}
          />
        </div>
      </div>
      <div id={panelId} hidden={!open} className="border-t">
        {module.lessons.length === 0 ? (
          <Typography
            variant="small"
            className="px-6 py-4 text-muted-foreground"
          >
            No lessons in this module yet.
          </Typography>
        ) : (
          <ul className="divide-y divide-border">
            {module.lessons.map((lesson) => (
              <LessonRow
                key={lesson.id}
                courseId={courseId}
                lesson={lesson}
                status={statuses.get(lesson.id)}
                upNext={lesson.id === upNextId}
              />
            ))}
          </ul>
        )}
      </div>
    </Card>
  );
}
