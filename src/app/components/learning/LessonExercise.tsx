import { Alert } from "@/app/components/ui/alert";
import { Skeleton } from "@/app/components/ui/skeleton";
import { useExercise } from "@/app/hooks/learning.hooks";
import { useModuleExerciseProgress } from "@/app/hooks/progress.hooks";
import { languageNames } from "@/app/lib/learning";
import { ExerciseCard } from "./ExerciseCard";

interface LessonExerciseProps {
  exerciseId: string;
  moduleId: string;
}

export function LessonExercise({ exerciseId, moduleId }: LessonExerciseProps) {
  const exercise = useExercise(exerciseId);
  const { data: progress } = useModuleExerciseProgress(moduleId);

  if (exercise.error) {
    return (
      <Alert variant="warning" title="This lesson's exercise isn't available">
        Carry on with the notes below; the exercise may be unpublished.
      </Alert>
    );
  }
  if (!exercise.data) return <Skeleton className="h-24 w-full rounded-xl" />;

  return (
    <ExerciseCard
      exercise={exercise.data}
      languages={languageNames(
        exercise.data.languages.map((l) => l.executionProfile.language),
      )}
      progress={progress?.get(exerciseId)}
    />
  );
}
