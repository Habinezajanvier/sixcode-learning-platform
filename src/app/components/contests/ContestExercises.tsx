import { Link } from "react-router";
import { DifficultyBadge } from "@/app/components/learning/DifficultyBadge";
import { EmptyState } from "@/app/components/ui/empty-state";
import { Typography } from "@/app/components/ui/typography";
import { exercisePointsText } from "@/app/lib/contest";
import { learnPaths, pluralize } from "@/app/lib/learning";

const limits = (exercise: IContestExercise["exercise"]) =>
  [
    exercise.timeLimit && `${exercise.timeLimit} ms per run`,
    exercise.memoryLimit && `${exercise.memoryLimit} MB memory`,
  ].filter(Boolean);

/**
 * The contest's exercises, which the backend sends only once it has started. Until
 * then, only that they are hidden is said.
 */
export function ContestExercises({ contest }: { contest: IContestDetail }) {
  const { exercises } = contest;
  if (!exercises) {
    return (
      <EmptyState
        title={
          contest.status === "cancelled"
            ? "This contest was cancelled"
            : "Revealed when the contest starts"
        }
        description={
          contest.status === "cancelled"
            ? "Its exercises won't be released."
            : "Everyone sees the exercises at the same moment, when the contest begins."
        }
      />
    );
  }
  if (exercises.length === 0) {
    return (
      <EmptyState
        title="No exercises"
        description="This contest has no exercises."
      />
    );
  }

  return (
    <div className="space-y-3">
      <Typography variant="caption" as="p">
        {pluralize(exercises.length, "exercise")}
      </Typography>
      <ol className="divide-y rounded-xl border">
        {exercises.map((item, index) => (
          <li
            key={item.id}
            aria-label={item.exercise.title}
            className="space-y-1.5 px-4 py-3"
          >
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <Typography variant="label" as="h3" className="min-w-0 flex-1">
                <Link
                  to={learnPaths.contestExercise(contest.id, item.id)}
                  className="rounded-sm hover:text-brand focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                  {index + 1}. {item.exercise.title}
                </Link>
              </Typography>
              <DifficultyBadge difficulty={item.exercise.difficulty} />
              <Typography
                variant="small"
                as="span"
                className="font-mono tabular-nums"
              >
                {exercisePointsText(item)}
              </Typography>
            </div>
            {item.exercise.description && (
              <Typography
                variant="small"
                as="p"
                className="text-muted-foreground"
              >
                {item.exercise.description}
              </Typography>
            )}
            {limits(item.exercise).length > 0 && (
              <Typography variant="caption" as="p">
                {limits(item.exercise).join(" · ")}
              </Typography>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}
