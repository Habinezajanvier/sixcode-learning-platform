import { Link } from "react-router";
import { Skeleton } from "@/app/components/ui/skeleton";
import { useExercise } from "@/app/hooks/learning.hooks";
import { errorKind } from "@/app/lib/api/errorMessage";
import { learnPaths } from "@/app/lib/learning";

// Progress rows carry no title; it comes from the exercise, whose query every
// cell shares with the IDE.

export function ExerciseTitleCell({ exerciseId }: { exerciseId: string }) {
  const { data: exercise, error, isPending } = useExercise(exerciseId);

  if (isPending) return <Skeleton className="h-4 w-40" />;
  if (!exercise) {
    return (
      <span className="text-sm text-muted-foreground">
        {errorKind(error) === "not_found"
          ? "Exercise no longer available"
          : "Couldn't load this exercise"}
      </span>
    );
  }
  return (
    <Link
      to={learnPaths.exercise(exercise.id)}
      className="truncate text-sm font-medium text-foreground hover:text-brand"
    >
      {exercise.title}
    </Link>
  );
}
