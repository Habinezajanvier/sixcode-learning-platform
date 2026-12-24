import { Section } from "@/app/components/ui/section";
import { useExercises } from "@/app/hooks/learning.hooks";
import { useModuleExerciseProgress } from "@/app/hooks/progress.hooks";
import { MAX_PAGE_SIZE } from "@/app/lib/api/request";
import { ExerciseCard } from "./ExerciseCard";

interface LessonPracticeProps {
  lesson: ILesson;
}

export function LessonPractice({ lesson }: LessonPracticeProps) {
  const { data: exercises } = useExercises({
    lessonId: lesson.id,
    limit: MAX_PAGE_SIZE,
  });
  // Statuses decorate the cards; without them the exercises still show.
  const { data: progress } = useModuleExerciseProgress(lesson.moduleId);

  const featured =
    lesson.payload &&
    "kind" in lesson.payload &&
    lesson.payload.kind === "exercise"
      ? lesson.payload.exerciseId
      : undefined;
  const others = exercises?.data.filter((exercise) => exercise.id !== featured);

  if (!others?.length) return null;

  return (
    <Section
      title="Practice"
      description="Open an exercise in the IDE to apply what you just learned."
    >
      <div className="space-y-4">
        {others.map((exercise) => (
          <ExerciseCard
            key={exercise.id}
            exercise={exercise}
            progress={progress?.get(exercise.id)}
          />
        ))}
      </div>
    </Section>
  );
}
