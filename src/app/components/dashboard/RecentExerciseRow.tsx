import { Link } from "react-router";
import { Skeleton } from "@/app/components/ui/skeleton";
import { StatusBadge } from "@/app/components/ui/status-badge";
import { Typography } from "@/app/components/ui/typography";
import { useExercise } from "@/app/hooks/learning.hooks";
import { errorKind } from "@/app/lib/api/errorMessage";
import { timeAgo } from "@/app/lib/format";
import { learnPaths, pluralize } from "@/app/lib/learning";

export function RecentExerciseRow({ attempt }: { attempt: IExerciseProgress }) {
  // The progress row carries no title; the exercise query is shared with the IDE's cache.
  const { data: exercise, error, isPending } = useExercise(attempt.exerciseId);
  const passed = attempt.status === "passed";

  const title = isPending ? (
    <Skeleton className="h-4 w-40" />
  ) : exercise ? (
    <Link
      to={learnPaths.exercise(exercise.id)}
      className="truncate text-sm font-medium text-foreground hover:text-brand"
    >
      {exercise.title}
    </Link>
  ) : (
    // A 404 means it was unpublished or removed since the attempt; the attempt
    // is still the learner's history, so the row stays.
    <span className="text-sm text-muted-foreground">
      {errorKind(error) === "not_found"
        ? "Exercise no longer available"
        : "Couldn't load this exercise"}
    </span>
  );

  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3.5">
      <div className="min-w-0 flex-1 space-y-1">
        {title}
        <Typography variant="caption" className="block">
          {pluralize(attempt.attempts, "attempt")}
          {attempt.lastAttemptedAt &&
            ` · last ${timeAgo(attempt.lastAttemptedAt)}`}
        </Typography>
      </div>
      {attempt.bestScore !== null && exercise && (
        <Typography variant="mono" className="text-xs">
          Best {attempt.bestScore}/{exercise.maxScore}
        </Typography>
      )}
      <StatusBadge
        tone={passed ? "success" : "neutral"}
        label={passed ? "Passed" : "Attempted"}
      />
    </li>
  );
}
