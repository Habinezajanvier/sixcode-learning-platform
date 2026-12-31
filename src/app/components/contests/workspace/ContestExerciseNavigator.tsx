import { ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "react-router";
import { Button } from "@/app/components/ui/button";
import { learnPaths } from "@/app/lib/learning";

interface ContestExerciseNavigatorProps {
  contest: IContestDetail;
  contestExerciseId: string;
}

/** The previous and next exercise in the contest's order. */
export function ContestExerciseNavigator({
  contest,
  contestExerciseId,
}: ContestExerciseNavigatorProps) {
  const exercises = contest.exercises ?? [];
  const index = exercises.findIndex((e) => e.id === contestExerciseId);
  if (index < 0 || exercises.length < 2) return null;
  const previous = exercises[index - 1];
  const next = exercises[index + 1];
  const step = (
    target: IContestExercise | undefined,
    label: string,
    icon: React.ReactNode,
  ) =>
    target ? (
      <Button
        asChild
        variant="ghost"
        size="icon"
        aria-label={`${label}: ${target.exercise.title}`}
      >
        <Link to={learnPaths.contestExercise(contest.id, target.id)}>
          {icon}
        </Link>
      </Button>
    ) : (
      <Button variant="ghost" size="icon" disabled aria-label={label}>
        {icon}
      </Button>
    );

  return (
    <nav aria-label="Contest exercises" className="flex items-center">
      {step(previous, "Previous exercise", <ChevronLeft />)}
      <span className="px-1 text-xs text-muted-foreground tabular-nums">
        {index + 1}/{exercises.length}
      </span>
      {step(next, "Next exercise", <ChevronRight />)}
    </nav>
  );
}
