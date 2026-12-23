import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { Link } from "react-router";
import { Button } from "@/app/components/ui/button";
import { useCompleteLesson } from "@/app/hooks/progress.hooks";
import { learnPaths } from "@/app/lib/learning";

interface LessonFooterProps {
  courseId: string;
  lessonId: string;
  completed: boolean;
  previous?: ILessonSummary;
  next?: ILessonSummary;
}

export function LessonFooter({
  courseId,
  lessonId,
  completed,
  previous,
  next,
}: LessonFooterProps) {
  const completeLesson = useCompleteLesson();

  return (
    <div className="flex flex-col gap-4 border-t pt-8 sm:flex-row sm:items-center">
      <Button
        variant={completed ? "neutral" : "default"}
        disabled={completed || completeLesson.isPending}
        onClick={() => completeLesson.mutate(lessonId)}
      >
        <Check />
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
        <Button asChild variant="ink">
          <Link
            to={
              next
                ? learnPaths.lesson(courseId, next.id)
                : learnPaths.course(courseId)
            }
          >
            {next ? "Next lesson" : "Back to course"}
            <ArrowRight />
          </Link>
        </Button>
      </div>
    </div>
  );
}
