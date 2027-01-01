import { formatCountdown } from "@/app/lib/contest";

export type MilestoneKind =
  "registration-closes" | "starts" | "ends" | "deadline";

export interface ContestMilestone {
  kind: MilestoneKind;
  /** UTC timestamp from the backend. */
  at: string;
}

const COMPETING: ContestParticipantStatus[] = ["registered", "active"];
const time = (iso: string) => new Date(iso).getTime();

/** How far the backend's clock is ahead of this device's, from a response's `serverTime`. */
export function serverOffset(serverTime: string, receivedAt: number) {
  return new Date(serverTime).getTime() - receivedAt;
}

/**
 * The next moment that matters in a contest, read from the status the backend gives:
 * a milestone never moves the status here, it only says when to ask the backend again.
 * While a participant's own time runs, their deadline comes before the contest's end.
 */
export function nextMilestone(
  contest: Pick<IContest, "status" | "startAt" | "endAt" | "registrationEndAt">,
  registration: IContestRegistration | null | undefined,
  now: number,
): ContestMilestone | null {
  switch (contest.status) {
    case "published":
      return contest.registrationEndAt &&
        time(contest.registrationEndAt) < time(contest.startAt)
        ? { kind: "registration-closes", at: contest.registrationEndAt }
        : { kind: "starts", at: contest.startAt };
    case "scheduled":
      return { kind: "starts", at: contest.startAt };
    case "active": {
      const deadline = registration?.deadlineAt;
      const ownClock =
        registration &&
        COMPETING.includes(registration.status) &&
        deadline &&
        time(deadline) < time(contest.endAt) &&
        time(deadline) > now;
      return ownClock
        ? { kind: "deadline", at: deadline }
        : { kind: "ends", at: contest.endAt };
    }
    default:
      return null;
  }
}

/** Milestones the backend's scheduler acts on; a participant's deadline moves no status. */
export function movesStatus(kind: MilestoneKind) {
  return kind !== "deadline";
}

const LABELS: Record<MilestoneKind, string> = {
  "registration-closes": "Registration closes in",
  starts: "Starts in",
  ends: "Ends in",
  deadline: "Your time ends in",
};

const AWAITING: Record<MilestoneKind, string> = {
  "registration-closes": "Registration is closing",
  starts: "Starting soon",
  ends: "Ending now",
  deadline: "Your time is up",
};

/** What a countdown to the milestone says before it, and once it has passed. */
export function milestoneText(kind: MilestoneKind, passed: boolean) {
  return passed ? AWAITING[kind] : LABELS[kind];
}

/** Time left for people: "3 days 4 h" from a day out, then "1:05:09", "4:07". */
export function formatTimeLeft(ms: number) {
  const days = Math.floor(ms / 86_400_000);
  if (days < 1) return formatCountdown(ms);
  const hours = Math.floor((ms % 86_400_000) / 3_600_000);
  const dayText = `${days} ${days === 1 ? "day" : "days"}`;
  return hours ? `${dayText} ${hours} h` : dayText;
}

export interface TimeNotice {
  title: string;
  description: string;
}

/**
 * What a participant is told once their time, or the contest, is over. The contest's
 * status is the backend's; the deadline only informs, and the backend still decides
 * whether each submission is late.
 */
export function timeNotice(
  contest: Pick<IContest, "status" | "lateSubmissionPolicy">,
  registration: IContestRegistration | null | undefined,
  now: number,
): TimeNotice | null {
  switch (contest.status) {
    case "ended":
      return {
        title: "The contest has ended",
        description:
          "Submissions are closed. Final results appear once every submission is scored.",
      };
    case "finalized":
      return {
        title: "The contest is over",
        description: "Submissions are closed and the final results are out.",
      };
    case "cancelled":
      return {
        title: "The contest was cancelled",
        description: "Submissions are closed.",
      };
    case "active":
      if (
        !registration ||
        !COMPETING.includes(registration.status) ||
        time(registration.deadlineAt) > now
      ) {
        return null;
      }
      return {
        title: "Your time is up",
        description:
          contest.lateSubmissionPolicy === "accept_unscored"
            ? "You can still submit, but late submissions won't score."
            : "New submissions won't be accepted.",
      };
    default:
      return null;
  }
}
