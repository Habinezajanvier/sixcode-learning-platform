import { Card, CardContent } from "@/app/components/ui/card";
import { Typography } from "@/app/components/ui/typography";
import {
  contestDuration,
  latePolicyText,
  leaderboardText,
  registrationPeriod,
  submissionLimitText,
} from "@/app/lib/contest";
import { formatDateTime, localTimeZone } from "@/app/lib/format";
import { ContestEligibility } from "./ContestEligibility";

function When({ iso }: { iso: string }) {
  return <time dateTime={iso}>{formatDateTime(iso)}</time>;
}

/** A contest's schedule and terms, as the backend sets them. */
export function ContestFacts({
  contest,
  className,
}: {
  contest: IContestDetail;
  className?: string;
}) {
  const rows: [string, React.ReactNode][] = [
    ["Starts", <When iso={contest.startAt} />],
    ["Ends", <When iso={contest.endAt} />],
    ["Duration", contestDuration(contest)],
    ["Registration", registrationPeriod(contest)],
    [
      "Eligibility",
      <ContestEligibility learningPathId={contest.learningPathId} />,
    ],
    [
      "Places",
      contest.maxParticipants === null
        ? "No limit"
        : `Up to ${contest.maxParticipants} participants`,
    ],
    ["Submissions", submissionLimitText(contest.submissionLimit)],
    ["Late work", latePolicyText(contest.lateSubmissionPolicy)],
    ["Leaderboard", leaderboardText(contest.leaderboardVisibility)],
  ];

  return (
    <Card role="region" aria-labelledby="contest-facts" className={className}>
      <CardContent className="space-y-4 pt-6">
        <Typography variant="label" as="h2" id="contest-facts">
          At a glance
        </Typography>
        <dl className="space-y-3 text-sm">
          {rows.map(([label, value]) => (
            <div key={label}>
              <dt className="text-muted-foreground">{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <Typography variant="caption" className="text-muted-foreground">
          Times are in your time zone ({localTimeZone()}).
        </Typography>
      </CardContent>
    </Card>
  );
}
