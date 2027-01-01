import { DataTable } from "@/app/components/ui/data-table";
import { ErrorState } from "@/app/components/ui/error-state";
import { Skeleton } from "@/app/components/ui/skeleton";
import { useContestRegistration } from "@/app/hooks/contests.hooks";
import { useContestLeaderboard } from "@/app/hooks/leaderboard.hooks";
import {
  participationOutcome,
  type ResultsStage,
} from "@/app/lib/contestResults";
import { exerciseResultColumns } from "./exerciseResultColumns";
import { MyResult } from "./MyResult";
import { ResultsStatus } from "./ResultsStatus";
import { TopStandings } from "./TopStandings";

interface ContestResultsProps {
  contest: IContestDetail;
  stage: ResultsStage;
}

/**
 * A finished contest's results: whether they are final, the learner's own result and
 * exercise scores, and the top of the standings as far as their visibility allows.
 */
export function ContestResults({ contest, stage }: ContestResultsProps) {
  const registration = useContestRegistration(contest.id);
  const board = useContestLeaderboard(contest, 1);

  const error = board.error ?? registration.error;
  if (error && (!board.data || registration.isError)) {
    return (
      <ErrorState
        error={error}
        entity="result"
        onRetry={() => {
          void board.refetch();
          void registration.refetch();
        }}
      />
    );
  }
  if (!board.data || registration.isPending) {
    return <Skeleton className="h-64 rounded-xl" />;
  }

  const mine = registration.data ?? null;
  const { me, standings } = board.data;
  const outcome = participationOutcome(mine, me);
  const exercises = contest.exercises ?? [];

  return (
    <div className="space-y-6">
      <ResultsStatus stage={stage} />
      <MyResult
        outcome={outcome}
        stage={stage}
        me={me}
        registration={mine}
        ranked={standings?.meta.total}
        exerciseCount={exercises.length}
      />
      {outcome === "scored" && me && exercises.length > 0 && (
        <DataTable
          title="Your exercise scores"
          columns={exerciseResultColumns}
          data={exercises.map((exercise) => ({
            contestId: contest.id,
            exercise,
            best: me.exercises.find((e) => e.contestExerciseId === exercise.id),
            canOpen: mine?.status === "registered" || mine?.status === "active",
          }))}
        />
      )}
      <TopStandings contestId={contest.id} leaderboard={board.data} />
    </div>
  );
}
