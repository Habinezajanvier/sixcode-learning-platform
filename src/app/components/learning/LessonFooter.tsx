import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { Link } from "react-router";
import { Button } from "@/app/components/ui/button";
import { Spinner } from "@/app/components/ui/spinner";
import { useCompleteLesson } from "@/app/hooks/progress.hooks";
import { learnPaths } from "@/app/lib/learning";

interface LessonFooterProps {
  courseId: string;
  lessonId: string;
  completed: boolean;
  /** Runs once the backend has recorded the completion. */
  onComplete?: () => void;
  previous?: ILessonSummary;
  next?: ILessonSummary;
  /** Set when the next lesson opens a different module. */
  nextModule?: IModule;
}

export function LessonFooter({
  courseId,
  lessonId,
  completed,
  onComplete,
  previous,
  next,
  nextModule,
}: LessonFooterProps) {
  const completeLesson = useCompleteLesson();

  return (
    <div className="flex flex-col gap-4 border-t pt-8 sm:flex-row sm:items-center">
      <Button
        variant={completed ? "neutral" : "default"}
        disabled={completed || completeLesson.isPending}
        aria-busy={completeLesson.isPending || undefined}
        onClick={() =>
          completeLesson.mutate(lessonId, { onSuccess: onComplete })
        }
      >
        {completeLesson.isPending ? <Spinner decorative /> : <Check />}
        {completed ? "Completed" : "Mark as complete"}
      </Button>

      <div className="flex gap-2 sm:ml-auto">
        {previous && (
          <Button asChild variant="neutral">
            <Link to={learnPaths.lesson(courseId, previous.id)}>
              <ArrowLeft />
              Previous
            </Link>
          </Button>
        )}
        <Button asChild variant="ink" className="h-auto min-h-9 py-1.5">
          <Link
            to={
              next
                ? learnPaths.lesson(courseId, next.id)
                : learnPaths.course(courseId)
            }
          >
            <span className="flex flex-col items-start leading-tight">
              {next && (
                <span className="text-xs font-normal opacity-70">
                  {nextModule
                    ? `Next module: ${nextModule.title}`
                    : "Next lesson"}
                </span>
              )}
              <span className="max-w-56 truncate">
                {next ? next.title : "Back to course"}
              </span>
            </span>
            <ArrowRight />
          </Link>
        </Button>
      </div>
    </div>
  );
}
