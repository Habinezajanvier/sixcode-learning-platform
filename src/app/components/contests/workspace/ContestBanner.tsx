import { Trophy } from "lucide-react";
import { Link } from "react-router";
import { useContestStanding } from "@/app/hooks/contests.hooks";
import { exercisePointsText, exerciseStanding } from "@/app/lib/contest";
import { learnPaths } from "@/app/lib/learning";

interface ContestBannerProps {
  contest: IContestDetail;
  contestExercise: IContestExercise;
}

/**
 * Says the learner is in a contest, with this exercise's points: their best so far
 * and the submissions counted, both from their backend standing.
 */
export function ContestBanner({
  contest,
  contestExercise,
}: ContestBannerProps) {
  const { data: standing } = useContestStanding(contest.id);
  const mine = exerciseStanding(standing, contestExercise.id);
  const limit = contest.submissionLimit;

  return (
    <section
      aria-label="Contest exercise"
      className="flex items-start gap-3 border-b bg-brand/5 px-4 py-3 text-sm"
    >
      <Trophy aria-hidden className="mt-0.5 size-4 shrink-0 text-brand" />
      <div className="min-w-0 flex-1 space-y-0.5">
        <p className="font-medium">
          Contest exercise · worth {exercisePointsText(contestExercise)}
        </p>
        <p className="text-muted-foreground">
          {mine
            ? `Your best: ${mine.score} of ${contestExercise.maximumScore} points`
            : "No points yet"}
          {limit
            ? ` · ${mine?.attempts ?? 0} of ${limit} submissions used`
            : mine
              ? ` · ${mine.attempts} ${mine.attempts === 1 ? "submission" : "submissions"}`
              : ""}
        </p>
      </div>
      <Link
        to={learnPaths.contestLeaderboard(contest.id)}
        className="shrink-0 font-medium text-brand underline-offset-4 hover:underline"
      >
        Leaderboard
      </Link>
    </section>
  );
}
