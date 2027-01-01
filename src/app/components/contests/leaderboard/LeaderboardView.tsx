import { useState } from "react";
import { EyeOff, Trophy } from "lucide-react";
import { DataTable } from "@/app/components/ui/data-table";
import { EmptyState } from "@/app/components/ui/empty-state";
import { ErrorState } from "@/app/components/ui/error-state";
import { Skeleton } from "@/app/components/ui/skeleton";
import {
  LEADERBOARD_PAGE_SIZE,
  useContestLeaderboard,
} from "@/app/hooks/leaderboard.hooks";
import { resultsStage } from "@/app/lib/contestResults";
import { ResultsStatus } from "../results/ResultsStatus";
import { leaderboardColumns } from "./leaderboardColumns";
import { LiveIndicator } from "./LiveIndicator";
import { MyStanding } from "./MyStanding";

const HIDDEN_TEXT: Record<LeaderboardVisibility, string> = {
  live: "",
  after_end: "The full standings are published when the contest ends.",
  hidden: "This contest's standings aren't published.",
};

export function LeaderboardView({ contest }: { contest: IContestDetail }) {
  const [page, setPage] = useState(1);
  const board = useContestLeaderboard(contest, page);
  const exercises = contest.exercises ?? [];
  const stage = resultsStage(contest);

  if (board.error && !board.data) {
    return (
      <ErrorState
        error={board.error}
        entity="leaderboard"
        onRetry={() => void board.refetch()}
      />
    );
  }
  if (!board.data) return <Skeleton className="h-96 rounded-xl" />;
  const { standings, me, serverTime } = board.data;

  return (
    <div className="space-y-6">
      <LiveIndicator
        status={board.liveStatus}
        live={board.live}
        serverTime={serverTime}
      />
      {stage && <ResultsStatus stage={stage} />}
      {me && <MyStanding me={me} exerciseCount={exercises.length} />}
      {standings ? (
        <DataTable
          columns={leaderboardColumns(exercises, me?.participantId)}
          data={standings.items}
          isLoading={board.isPlaceholderData}
          pagination={
            standings.meta.total > LEADERBOARD_PAGE_SIZE
              ? {
                  page,
                  pageSize: LEADERBOARD_PAGE_SIZE,
                  total: standings.meta.total,
                  onPageChange: setPage,
                }
              : undefined
          }
          emptyState={
            <EmptyState
              icon={Trophy}
              title="No scores yet"
              description="Participants appear here once a submission is scored."
            />
          }
        />
      ) : (
        <EmptyState
          icon={EyeOff}
          title="Standings not published yet"
          description={
            HIDDEN_TEXT[contest.leaderboardVisibility] ||
            "Only your own standing is shown."
          }
        />
      )}
    </div>
  );
}
