import { useId, useState } from "react";
import { ChevronDown } from "lucide-react";
import { Link } from "react-router";
import { CompletionMeter } from "@/app/components/learning/CompletionMeter";
import { Button } from "@/app/components/ui/button";
import { StatusBadge } from "@/app/components/ui/status-badge";
import { cn } from "@/app/components/ui/utils";
import { learnPaths } from "@/app/lib/learning";
import { progressStatus } from "@/app/lib/progress";
import { ModuleProgressList } from "./ModuleProgressList";

interface CourseProgressRowProps {
  course: ILearningPathProgress["courses"][number];
}

export function CourseProgressRow({ course }: CourseProgressRowProps) {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  return (
    <li className="space-y-4 py-4">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <Link
            to={learnPaths.course(course.courseId)}
            className="truncate text-sm font-medium text-foreground hover:text-brand"
          >
            {course.title}
          </Link>
          <StatusBadge {...progressStatus(course)} />
        </div>
        <CompletionMeter
          progress={course}
          name={course.title}
          className="w-full sm:w-56"
        />
        {/* Modules load only when asked for: one request per opened course. */}
        <Button
          variant="ghost"
          size="sm"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? "Hide modules" : "Show modules"}
          <ChevronDown
            className={cn("transition-transform", open && "rotate-180")}
          />
        </Button>
      </div>
      {open && (
        <div id={panelId} className="rounded-lg bg-muted/40 p-4">
          <ModuleProgressList courseId={course.courseId} />
        </div>
      )}
    </li>
  );
}
