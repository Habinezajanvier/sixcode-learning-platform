import { useParams } from "react-router";
import { LeaderboardView } from "@/app/components/contests/leaderboard/LeaderboardView";
import { Breadcrumbs } from "@/app/components/ui/breadcrumbs";
import { ErrorState } from "@/app/components/ui/error-state";
import { PageSkeleton } from "@/app/components/ui/page-skeleton";
import { StatusBadge } from "@/app/components/ui/status-badge";
import { Typography } from "@/app/components/ui/typography";
import { useContest } from "@/app/hooks/contests.hooks";
import { contestStatus } from "@/app/lib/contest";
import { isUuid, notFound } from "@/app/lib/ids";
import { learnPaths } from "@/app/lib/learning";

export function ContestLeaderboard() {
  const { contestId } = useParams();
  const contest = useContest(contestId);

  const error = isUuid(contestId) ? contest.error : notFound("Contest");
  if (error) {
    return (
      <ErrorState
        error={error}
        entity="contest"
        onRetry={() => void contest.refetch()}
      />
    );
  }
  if (!contest.data) return <PageSkeleton />;
  const data = contest.data;

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <Breadcrumbs
          items={[
            { label: "Contests", to: learnPaths.contests() },
            { label: data.title, to: learnPaths.contest(data.id) },
            { label: "Leaderboard" },
          ]}
        />
        <div className="flex flex-wrap items-center gap-3">
          <Typography variant="h1">Leaderboard</Typography>
          <StatusBadge {...contestStatus(data.status)} />
        </div>
      </div>
      <LeaderboardView contest={data} />
    </div>
  );
}
