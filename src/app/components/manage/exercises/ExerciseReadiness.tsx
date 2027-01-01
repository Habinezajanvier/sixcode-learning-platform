import { Alert } from "@/app/components/ui/alert";
import { exerciseReadiness } from "@/app/lib/exerciseForm";

/** What would stop learners opening or submitting the exercise; nothing when ready. */
export function ExerciseReadiness({
  exercise,
}: {
  exercise: IManagedExercise;
}) {
  const issues = exerciseReadiness(exercise);
  if (!issues.length) return null;
  return (
    <Alert variant="warning" title="Not ready for learners yet">
      <ul className="list-disc space-y-1 pl-4">
        {issues.map((issue) => (
          <li key={issue}>{issue}</li>
        ))}
      </ul>
    </Alert>
  );
}
