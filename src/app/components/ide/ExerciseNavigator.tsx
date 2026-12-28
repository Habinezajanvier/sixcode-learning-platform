import { Fragment } from "react";
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "react-router";
import { Button } from "@/app/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/app/components/ui/dropdown-menu";
import { StatusBadge } from "@/app/components/ui/status-badge";
import { useCourseExercises } from "@/app/hooks/learning.hooks";
import { learnPaths } from "@/app/lib/learning";
import { exerciseStatus } from "@/app/lib/progress";

interface StepProps {
  to?: IExerciseListItem;
  label: string;
  children: React.ReactNode;
}

function Step({ to, label, children }: StepProps) {
  if (!to) {
    return (
      <Button variant="ghost" size="icon" disabled aria-label={label}>
        {children}
      </Button>
    );
  }
  return (
    <Button asChild variant="ghost" size="icon" aria-label={label}>
      <Link to={learnPaths.exercise(to.id)} title={to.title}>
        {children}
      </Link>
    </Button>
  );
}

/** Moves between the exercises of a course, in curriculum order. */
export function ExerciseNavigator({
  exerciseId,
  courseId,
}: {
  exerciseId: string;
  courseId?: string;
}) {
  const { data: exercises } = useCourseExercises(courseId);
  const index = exercises?.findIndex((e) => e.id === exerciseId) ?? -1;
  // Navigation is a convenience: while loading or on failure the header simply goes without it.
  if (!exercises || index === -1 || exercises.length < 2) return null;

  return (
    <nav aria-label="Course exercises" className="flex items-center">
      <span className="hidden sm:contents">
        <Step to={exercises[index - 1]} label="Previous exercise">
          <ChevronLeft />
        </Step>
      </span>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            className="px-2 font-mono tabular-nums"
            aria-label={`Exercise ${index + 1} of ${exercises.length}`}
          >
            {index + 1}/{exercises.length}
            <ChevronDown />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="end"
          className="max-h-96 w-80 overflow-y-auto"
        >
          {exercises.map((exercise, i) => {
            const status = exerciseStatus(exercise.progress);
            const newModule =
              exercise.module.id !== exercises[i - 1]?.module.id;
            return (
              <Fragment key={exercise.id}>
                {newModule && (
                  <DropdownMenuLabel className="truncate text-xs text-muted-foreground">
                    {exercise.module.title}
                  </DropdownMenuLabel>
                )}
                <DropdownMenuItem asChild>
                  <Link
                    to={learnPaths.exercise(exercise.id)}
                    aria-current={i === index ? "page" : undefined}
                    className="aria-[current]:bg-muted"
                  >
                    <span className="w-5 shrink-0 font-mono text-xs text-muted-foreground tabular-nums">
                      {i + 1}
                    </span>
                    <span className="min-w-0 flex-1 truncate">
                      {exercise.title}
                    </span>
                    {status && (
                      <StatusBadge tone={status.tone} label={status.label} />
                    )}
                  </Link>
                </DropdownMenuItem>
              </Fragment>
            );
          })}
        </DropdownMenuContent>
      </DropdownMenu>
      <span className="hidden sm:contents">
        <Step to={exercises[index + 1]} label="Next exercise">
          <ChevronRight />
        </Step>
      </span>
    </nav>
  );
}
