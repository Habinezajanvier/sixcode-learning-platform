import { ArrowLeft } from "lucide-react";
import { Link } from "react-router";
import { Button } from "@/app/components/ui/button";
import { Typography } from "@/app/components/ui/typography";
import { useModule } from "@/app/hooks/learning.hooks";
import { learnPaths } from "@/app/lib/learning";
import { ExerciseNavigator } from "./ExerciseNavigator";
import { IdeActions, type IdeActionsProps } from "./IdeActions";

interface IdeHeaderProps extends IdeActionsProps {
  exercise: IExerciseDetail;
}

export function IdeHeader({ exercise, ...actions }: IdeHeaderProps) {
  // Exercises record their module, not their course; the module supplies the course id.
  const { data: module } = useModule(exercise.moduleId);
  const back = !module
    ? { to: learnPaths.dashboard(), label: "Back to dashboard" }
    : exercise.lessonId
      ? {
          to: learnPaths.lesson(module.courseId, exercise.lessonId),
          label: "Back to lesson",
        }
      : { to: learnPaths.course(module.courseId), label: "Back to course" };

  return (
    <header className="flex h-14 shrink-0 items-center gap-2 border-b px-3 sm:gap-3 sm:px-4">
      <Button asChild variant="ghost" size="icon" aria-label={back.label}>
        <Link to={back.to}>
          <ArrowLeft />
        </Link>
      </Button>
      <div className="min-w-0 flex-1">
        {module && (
          <Typography variant="caption" className="block truncate">
            {module.title}
          </Typography>
        )}
        <Typography variant="label" as="h1" className="block truncate">
          {exercise.title}
        </Typography>
      </div>
      <ExerciseNavigator exerciseId={exercise.id} courseId={module?.courseId} />
      <IdeActions {...actions} />
    </header>
  );
}
