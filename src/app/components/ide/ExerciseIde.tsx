import { useExerciseLanguage } from "@/app/hooks/exerciseWorkspace.hooks";
import { ExerciseWorkspace } from "./ExerciseWorkspace";

/**
 * Mount with `key={exercise.id}` so switching exercises starts a fresh workspace.
 * Switching language remounts the workspace too; each language keeps its own drafts.
 */
export function ExerciseIde({ exercise }: { exercise: IExerciseDetail }) {
  const [languageId, setLanguageId] = useExerciseLanguage(exercise);

  return (
    <ExerciseWorkspace
      key={languageId ?? "none"}
      exercise={exercise}
      languageId={languageId}
      onLanguageChange={setLanguageId}
    />
  );
}
