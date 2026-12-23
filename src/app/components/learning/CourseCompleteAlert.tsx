import { ArrowRight } from "lucide-react";
import { Link } from "react-router";
import { Alert } from "@/app/components/ui/alert";
import { Button } from "@/app/components/ui/button";
import { useLearningPathProgress } from "@/app/hooks/progress.hooks";
import { learnPaths } from "@/app/lib/learning";

interface CourseCompleteAlertProps {
  courseId: string;
  learningPathId: string;
}

export function CourseCompleteAlert({
  courseId,
  learningPathId,
}: CourseCompleteAlertProps) {
  const { data: path } = useLearningPathProgress(learningPathId);
  const courses = path?.courses ?? [];
  const index = courses.findIndex((course) => course.courseId === courseId);
  const next = index >= 0 ? courses[index + 1] : undefined;

  return (
    <Alert
      variant="success"
      title="You've completed this course"
      action={
        <Button asChild size="sm" variant={next ? "default" : "neutral"}>
          <Link
            to={
              next
                ? learnPaths.course(next.courseId)
                : learnPaths.path(learningPathId)
            }
          >
            {next ? `Next course: ${next.title}` : "Back to the path"}
            <ArrowRight />
          </Link>
        </Button>
      }
    >
      {next
        ? "Every lesson and exercise is done. Keep going with the next course in this path."
        : "That was the last course in this path."}
    </Alert>
  );
}
