import { Link } from "react-router";
import { useExerciseLinkState } from "@/app/hooks/exerciseReturn.hooks";
import { learnPaths } from "@/app/lib/learning";

/** Opens an exercise from the exercise list, which leaving it leads back to. */
export function ManagedExerciseLink({
  exercise,
}: {
  exercise: Pick<IExercise, "id" | "title">;
}) {
  return (
    <Link
      to={learnPaths.manageExercise(exercise.id)}
      state={useExerciseLinkState()}
      className="font-medium hover:underline"
    >
      {exercise.title}
    </Link>
  );
}
