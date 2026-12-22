import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { Link } from "react-router";
import { Button } from "@/app/components/ui/button";
import { useCompleteLesson } from "@/app/hooks/learning.hooks";
import { learnPaths } from "@/app/lib/learning";

export function LessonFooter({ lesson }: { lesson: ILessonDetail }) {
  const completeLesson = useCompleteLesson();
  const courseSlug = lesson.course.slug;

  return (
    <div className="flex flex-col gap-4 border-t pt-8 sm:flex-row sm:items-center">
      <Button
        variant={lesson.completed ? "neutral" : "default"}
        disabled={lesson.completed || completeLesson.isPending}
        onClick={() => completeLesson.mutate(lesson.id)}
      >
        <Check />
        {lesson.completed ? "Completed" : "Mark as complete"}
      </Button>

      <div className="flex gap-2 sm:ml-auto">
        {lesson.previous && (
          <Button asChild variant="neutral">
            <Link to={learnPaths.lesson(courseSlug, lesson.previous.slug)}>
              <ArrowLeft />
              Previous
            </Link>
          </Button>
        )}
        <Button asChild variant="ink">
          <Link
            to={
              lesson.next
                ? learnPaths.lesson(courseSlug, lesson.next.slug)
                : learnPaths.course(courseSlug)
            }
          >
            {lesson.next ? "Next lesson" : "Back to course"}
            <ArrowRight />
          </Link>
        </Button>
      </div>
    </div>
  );
}
