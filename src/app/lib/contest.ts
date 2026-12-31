import { formatDateTime, formatMinutes } from "./format";
import type { StatusView } from "./progress";

const STATUSES: Record<ContestStatus, StatusView> = {
  draft: { tone: "neutral", label: "Draft" },
  published: { tone: "info", label: "Registration open" },
  scheduled: { tone: "neutral", label: "Upcoming" },
  active: { tone: "active", label: "Live" },
  ended: { tone: "neutral", label: "Ended" },
  finalized: { tone: "success", label: "Results final" },
  cancelled: { tone: "warning", label: "Cancelled" },
};

/** A contest's status as the backend sets it; the backend alone moves it on in time. */
export function contestStatus(status: ContestStatus): StatusView {
  return STATUSES[status];
}

/** The statuses a learner can filter by, in the order a contest moves through them. */
export const CONTEST_FILTERS: ContestStatus[] = [
  "published",
  "scheduled",
  "active",
  "ended",
  "finalized",
  "cancelled",
];

const PARTICIPANTS: Record<ContestParticipantStatus, StatusView> = {
  registered: { tone: "info", label: "Registered" },
  active: { tone: "active", label: "Taking part" },
  withdrawn: { tone: "neutral", label: "Withdrawn" },
  disqualified: { tone: "error", label: "Disqualified" },
};

/** The learner's own standing in a contest. */
export function participantStatus(
  status: ContestParticipantStatus,
): StatusView {
  return PARTICIPANTS[status];
}

/**
 * How long a contest lasts: each participant's own time limit when it has one,
 * otherwise the length of its window, from the backend's dates.
 */
export function contestDuration(
  contest: Pick<IContest, "durationMinutes" | "startAt" | "endAt">,
): string {
  if (contest.durationMinutes) {
    return `${formatMinutes(contest.durationMinutes)} from when you start`;
  }
  const minutes =
    (new Date(contest.endAt).getTime() - new Date(contest.startAt).getTime()) /
    60_000;
  return `${formatMinutes(Math.max(0, Math.round(minutes)))}, start to end`;
}

/** The registration window in words; it closes when the contest ends unless set earlier. */
export function registrationPeriod(
  contest: Pick<
    IContest,
    "registrationStartAt" | "registrationEndAt" | "endAt"
  >,
): string {
  const closes = formatDateTime(contest.registrationEndAt ?? contest.endAt);
  return contest.registrationStartAt
    ? `${formatDateTime(contest.registrationStartAt)} – ${closes}`
    : `Until ${closes}`;
}
