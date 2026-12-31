import { useState } from "react";
import { Button } from "@/app/components/ui/button";
import { Card, CardContent } from "@/app/components/ui/card";
import { ConfirmDialog } from "@/app/components/ui/confirm-dialog";
import { Skeleton } from "@/app/components/ui/skeleton";
import { Spinner } from "@/app/components/ui/spinner";
import { StatusBadge } from "@/app/components/ui/status-badge";
import { Typography } from "@/app/components/ui/typography";
import {
  useContestRegistration,
  useRegisterContest,
  useWithdrawContest,
} from "@/app/hooks/contests.hooks";
import {
  canWithdraw,
  participantStatus,
  registrationOffer,
} from "@/app/lib/contest";
import { ParticipationText } from "./ParticipationText";
import { RegistrationError } from "./RegistrationError";

interface ContestRegistrationPanelProps {
  contest: IContestDetail;
  className?: string;
}

export function ContestRegistrationPanel({
  contest,
  className,
}: ContestRegistrationPanelProps) {
  const registration = useContestRegistration(contest.id);
  const register = useRegisterContest(contest.id);
  const withdraw = useWithdrawContest(contest.id);
  const [confirming, setConfirming] = useState(false);

  if (registration.isPending) {
    return <Skeleton className={`h-36 rounded-xl ${className ?? ""}`} />;
  }
  const mine = registration.data ?? null;
  const offer = registrationOffer(contest, mine);

  return (
    <Card
      role="region"
      aria-labelledby="contest-registration"
      className={className}
    >
      <CardContent className="space-y-4 pt-6">
        <div className="flex items-center justify-between gap-3">
          <Typography variant="label" as="h2" id="contest-registration">
            Your participation
          </Typography>
          {mine && <StatusBadge {...participantStatus(mine.status)} />}
        </div>
        {registration.isError ? (
          <div className="space-y-3">
            <Typography variant="small">
              Your registration couldn't be loaded.
            </Typography>
            <Button
              variant="neutral"
              size="sm"
              onClick={() => void registration.refetch()}
            >
              Try again
            </Button>
          </div>
        ) : (
          <>
            <ParticipationText
              offer={offer}
              contest={contest}
              registration={mine}
            />
            {offer === "register" && (
              <Button
                variant="ink"
                className="w-full"
                disabled={register.isPending}
                aria-busy={register.isPending}
                onClick={() => register.mutate(undefined)}
              >
                {register.isPending && (
                  <Spinner decorative className="text-current" />
                )}
                {mine?.status === "withdrawn" ? "Register again" : "Register"}
              </Button>
            )}
            {register.isError && offer === "register" && (
              <RegistrationError
                error={register.error}
                learningPathId={contest.learningPathId}
              />
            )}
            {canWithdraw(contest, mine) && (
              <Button
                variant="neutral"
                size="sm"
                onClick={() => setConfirming(true)}
              >
                Withdraw
              </Button>
            )}
          </>
        )}
      </CardContent>
      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title="Withdraw from this contest?"
        description="Your place is released. You can register again while registration is open."
        confirmLabel="Withdraw"
        cancelLabel="Stay registered"
        variant="destructive"
        onConfirm={() => withdraw.mutateAsync()}
      />
    </Card>
  );
}
