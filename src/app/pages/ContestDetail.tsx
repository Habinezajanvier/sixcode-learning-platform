import { Trophy } from "lucide-react";
import { Link, useParams } from "react-router";
import { ContestCountdown } from "@/app/components/contests/ContestCountdown";
import { ContestExercises } from "@/app/components/contests/ContestExercises";
import { ContestFacts } from "@/app/components/contests/ContestFacts";
import { ContestRegistrationPanel } from "@/app/components/contests/ContestRegistrationPanel";
import { ContestResults } from "@/app/components/contests/results/ContestResults";
import { ContestScoring } from "@/app/components/contests/ContestScoring";
import { Markdown } from "@/app/components/learning/markdown/Markdown";
import { Badge } from "@/app/components/ui/badge";
import { Button } from "@/app/components/ui/button";
import { Breadcrumbs } from "@/app/components/ui/breadcrumbs";
import { ErrorState } from "@/app/components/ui/error-state";
import { PageSkeleton } from "@/app/components/ui/page-skeleton";
import { Section } from "@/app/components/ui/section";
import { StatusBadge } from "@/app/components/ui/status-badge";
import { Typography } from "@/app/components/ui/typography";
import { useContestRefresh } from "@/app/hooks/contestClock.hooks";
import { useContest } from "@/app/hooks/contests.hooks";
import { contestStatus } from "@/app/lib/contest";
import { resultsStage } from "@/app/lib/contestResults";
import { isUuid, notFound } from "@/app/lib/ids";
import { learnPaths } from "@/app/lib/learning";

const STARTED: ContestStatus[] = ["active", "ended", "finalized"];

export function ContestDetail() {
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
  return <ContestPage contest={contest.data} />;
}

function ContestPage({ contest: data }: { contest: IContestDetail }) {
  useContestRefresh(data);
  const stage = resultsStage(data);

  return (
    <div className="space-y-12">
      <div className="space-y-5">
        <Breadcrumbs
          items={[
            { label: "Contests", to: learnPaths.contests() },
            { label: data.title },
          ]}
        />
        <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-2xl space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge {...contestStatus(data.status)} />
              {data.visibility === "private" && (
                <Badge variant="outline">Invite only</Badge>
              )}
            </div>
            <Typography variant="h1">{data.title}</Typography>
            {data.description && (
              <Typography variant="lead">{data.description}</Typography>
            )}
            {STARTED.includes(data.status) && (
              <Button asChild variant="neutral">
                <Link to={learnPaths.contestLeaderboard(data.id)}>
                  <Trophy aria-hidden />
                  Leaderboard
                </Link>
              </Button>
            )}
          </div>
          <div className="w-full shrink-0 space-y-4 lg:w-80">
            <ContestCountdown contest={data} />
            <ContestRegistrationPanel contest={data} />
            <ContestFacts contest={data} />
          </div>
        </div>
      </div>

      {stage && (
        <Section title="Results">
          <ContestResults contest={data} stage={stage} />
        </Section>
      )}
      {data.instructions && (
        <Section title="Rules">
          <Markdown content={data.instructions} />
        </Section>
      )}
      <Section title="Exercises">
        <ContestExercises contest={data} />
      </Section>
      <Section title="Scoring">
        <ContestScoring contest={data} />
      </Section>
    </div>
  );
}
