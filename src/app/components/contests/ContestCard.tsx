import { Link } from "react-router";
import { Badge } from "@/app/components/ui/badge";
import { Card, CardContent } from "@/app/components/ui/card";
import { StatusBadge } from "@/app/components/ui/status-badge";
import { Typography } from "@/app/components/ui/typography";
import {
  contestDuration,
  contestStatus,
  registrationPeriod,
} from "@/app/lib/contest";
import { formatDateTime } from "@/app/lib/format";
import { learnPaths } from "@/app/lib/learning";
import { markdownToText } from "@/app/lib/markdown";
import { ContestEligibility } from "./ContestEligibility";
import { ContestRegistration } from "./ContestRegistration";

function When({ iso }: { iso: string }) {
  return <time dateTime={iso}>{formatDateTime(iso)}</time>;
}

export function ContestCard({ contest }: { contest: IContest }) {
  const titleId = `contest-${contest.id}`;

  return (
    <Card aria-labelledby={titleId} role="article" className="h-full pt-6">
      <CardContent className="flex-1 space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge {...contestStatus(contest.status)} />
          <ContestRegistration contestId={contest.id} />
          {contest.visibility === "private" && (
            <Badge variant="outline">Invite only</Badge>
          )}
        </div>
        <Typography variant="h3" id={titleId}>
          <Link
            to={learnPaths.contest(contest.id)}
            className="rounded-sm hover:text-brand focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            {contest.title}
          </Link>
        </Typography>
        {contest.description && (
          <Typography
            variant="small"
            className="line-clamp-3 text-muted-foreground"
          >
            {markdownToText(contest.description)}
          </Typography>
        )}
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
          <dt className="text-muted-foreground">Starts</dt>
          <dd>
            <When iso={contest.startAt} />
          </dd>
          <dt className="text-muted-foreground">Ends</dt>
          <dd>
            <When iso={contest.endAt} />
          </dd>
          <dt className="text-muted-foreground">Duration</dt>
          <dd>{contestDuration(contest)}</dd>
          <dt className="text-muted-foreground">Registration</dt>
          <dd>{registrationPeriod(contest)}</dd>
          <dt className="text-muted-foreground">Eligibility</dt>
          <dd>
            <ContestEligibility learningPathId={contest.learningPathId} />
          </dd>
          {contest.maxParticipants !== null && (
            <>
              <dt className="text-muted-foreground">Places</dt>
              <dd>Up to {contest.maxParticipants} participants</dd>
            </>
          )}
        </dl>
      </CardContent>
    </Card>
  );
}
