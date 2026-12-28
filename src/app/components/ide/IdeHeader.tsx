import { ArrowLeft, Play, RotateCcw, Send } from "lucide-react";
import { Link } from "react-router";
import { ThemeToggle } from "@/app/components/layout/ThemeToggle";
import { UserMenu } from "@/app/components/layout/UserMenu";
import { Button } from "@/app/components/ui/button";
import { Spinner } from "@/app/components/ui/spinner";
import { Typography } from "@/app/components/ui/typography";
import { useModule } from "@/app/hooks/learning.hooks";
import { learnPaths } from "@/app/lib/learning";
import { ExerciseNavigator } from "./ExerciseNavigator";

interface IdeHeaderProps {
  exercise: IExerciseDetail;
  canRun: boolean;
  isRunning: boolean;
  isDirty: boolean;
  onRun: () => void;
  onReset: () => void;
}

export function IdeHeader({
  exercise,
  canRun,
  isRunning,
  isDirty,
  onRun,
  onReset,
}: IdeHeaderProps) {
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
      <Button
        variant="neutral"
        size="sm"
        disabled={!isDirty}
        onClick={onReset}
        aria-label="Reset to starter code"
      >
        <RotateCcw />
        <span className="hidden sm:inline">Reset</span>
      </Button>
      <Button
        variant="neutral"
        size="sm"
        disabled={!canRun || isRunning}
        onClick={onRun}
        title={canRun ? "Run (Ctrl/⌘ + Enter)" : undefined}
        aria-busy={isRunning}
      >
        {isRunning ? <Spinner decorative className="text-current" /> : <Play />}
        Run
      </Button>
      <Button
        size="sm"
        disabled
        aria-label="Submit"
        title="Submitting isn't available yet"
      >
        <Send />
        <span className="hidden sm:inline">Submit</span>
      </Button>
      <div className="hidden sm:contents">
        <ThemeToggle />
      </div>
      <UserMenu />
    </header>
  );
}
