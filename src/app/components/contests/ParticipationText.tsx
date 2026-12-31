import { Typography } from "@/app/components/ui/typography";
import { registrationPeriod, type RegistrationOffer } from "@/app/lib/contest";
import { formatDateTime } from "@/app/lib/format";
import { ContestEligibility } from "./ContestEligibility";

interface ParticipationTextProps {
  offer: RegistrationOffer;
  contest: IContestDetail;
  registration: IContestRegistration | null;
}

function When({ iso }: { iso: string }) {
  return <time dateTime={iso}>{formatDateTime(iso)}</time>;
}

/** Where the learner stands, in words, with the backend's own times. */
export function ParticipationText({
  offer,
  contest,
  registration,
}: ParticipationTextProps) {
  const text = (children: React.ReactNode) => (
    <Typography variant="small" as="p">
      {children}
    </Typography>
  );

  switch (offer) {
    case "register":
      return (
        <div className="space-y-2">
          {registration?.status === "withdrawn" &&
            text("You withdrew earlier. You can register again.")}
          {text(<>Registration: {registrationPeriod(contest)}.</>)}
          <Typography variant="caption" as="p">
            <ContestEligibility learningPathId={contest.learningPathId} />.
          </Typography>
        </div>
      );
    case "closed":
      return text("Registration has closed.");
    case "over":
      return text(
        contest.status === "cancelled"
          ? "This contest was cancelled."
          : "This contest has ended.",
      );
    case "disqualified":
      return text(
        <>
          You were disqualified from this contest
          {registration?.disqualificationReason
            ? `: ${registration.disqualificationReason}`
            : "."}
        </>,
      );
    default:
      return registration
        ? text(
            <>
              {offer === "competing"
                ? "You're taking part. "
                : "You're registered. "}
              Your time runs from <When iso={registration.startedAt} /> until{" "}
              <When iso={registration.deadlineAt} />.
            </>,
          )
        : null;
  }
}
