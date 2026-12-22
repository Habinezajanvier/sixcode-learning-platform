import { ArrowLeft, Play, RotateCcw } from "lucide-react";
import { Link } from "react-router";
import { ThemeToggle } from "@/app/components/layout/ThemeToggle";
import { UserMenu } from "@/app/components/layout/UserMenu";
import { Button } from "@/app/components/ui/button";
import { Spinner } from "@/app/components/ui/spinner";
import { Typography } from "@/app/components/ui/typography";
import { learnPaths } from "@/app/lib/learning";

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
  return (
    <header className="flex h-14 shrink-0 items-center gap-3 border-b px-3 sm:px-4">
      <Button asChild variant="ghost" size="icon" aria-label="Back to lesson">
        <Link
          to={learnPaths.lesson(exercise.course.slug, exercise.lesson.slug)}
        >
          <ArrowLeft />
        </Link>
      </Button>
      <div className="min-w-0 flex-1">
        <Typography variant="caption" className="block truncate">
          {exercise.course.title} · {exercise.lesson.title}
        </Typography>
        <Typography variant="label" as="h1" className="block truncate">
          {exercise.title}
        </Typography>
      </div>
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
        size="sm"
        disabled={!canRun || isRunning}
        onClick={onRun}
        title={canRun ? "Run (Ctrl/⌘ + Enter)" : undefined}
      >
        {isRunning ? <Spinner className="text-current" /> : <Play />}
        Run
      </Button>
      <ThemeToggle />
      <UserMenu />
    </header>
  );
}
