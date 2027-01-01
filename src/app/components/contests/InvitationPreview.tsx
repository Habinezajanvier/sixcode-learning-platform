import { useNavigate } from "react-router";
import { Button } from "@/app/components/ui/button";
import { Spinner } from "@/app/components/ui/spinner";
import { StatusBadge } from "@/app/components/ui/status-badge";
import { Typography } from "@/app/components/ui/typography";
import { useRegisterContest } from "@/app/hooks/contests.hooks";
import {
  contestDuration,
  contestStatus,
  registrationPeriod,
} from "@/app/lib/contest";
import { formatDateTime } from "@/app/lib/format";
import { learnPaths } from "@/app/lib/learning";
import { markdownToText } from "@/app/lib/markdown";
import { RegistrationError } from "./RegistrationError";

interface InvitationPreviewProps {
  contest: IContestDetail;
  code: string;
  onBack: () => void;
}

/** The contest an invite code opened, registered for with that code. */
export function InvitationPreview({
  contest,
  code,
  onBack,
}: InvitationPreviewProps) {
  const navigate = useNavigate();
  const register = useRegisterContest(contest.id);

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <StatusBadge {...contestStatus(contest.status)} />
        <Typography variant="h4" as="h3">
          {contest.title}
        </Typography>
        {contest.description && (
          <Typography variant="small" className="text-muted-foreground">
            {markdownToText(contest.description)}
          </Typography>
        )}
      </div>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
        <dt className="text-muted-foreground">Starts</dt>
        <dd>{formatDateTime(contest.startAt)}</dd>
        <dt className="text-muted-foreground">Duration</dt>
        <dd>{contestDuration(contest)}</dd>
        <dt className="text-muted-foreground">Registration</dt>
        <dd>{registrationPeriod(contest)}</dd>
      </dl>
      {register.isError && (
        <RegistrationError
          error={register.error}
          learningPathId={contest.learningPathId}
        />
      )}
      <div className="flex flex-wrap justify-end gap-2">
        <Button variant="neutral" onClick={onBack}>
          Use another code
        </Button>
        <Button
          variant="ink"
          disabled={register.isPending}
          aria-busy={register.isPending}
          onClick={() =>
            register.mutate(code, {
              onSuccess: () => void navigate(learnPaths.contest(contest.id)),
            })
          }
        >
          {register.isPending && (
            <Spinner decorative className="text-current" />
          )}
          Register
        </Button>
      </div>
    </div>
  );
}
