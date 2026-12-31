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
 * How long a contest lasts: each participant's own time limit when it has one (the
 * backend starts it at the contest's start, or at registration if later), otherwise
 * the length of its window, from the backend's dates.
 */
export function contestDuration(
  contest: Pick<IContest, "durationMinutes" | "startAt" | "endAt">,
): string {
  if (contest.durationMinutes) {
    return `${formatMinutes(contest.durationMinutes)} each, from the start or from registering, if later`;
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

const LEADERBOARDS: Record<LeaderboardVisibility, string> = {
  live: "Everyone’s standings are shown while the contest runs.",
  after_end:
    "You see your own standing while it runs, and everyone’s once it ends.",
  hidden: "Only your own standing is shown.",
};

/** Who sees the standings, and when. */
export function leaderboardText(visibility: LeaderboardVisibility) {
  return LEADERBOARDS[visibility];
}

/** How many submissions count per exercise; the backend enforces it. */
export function submissionLimitText(limit: number | null) {
  if (!limit) return "No limit on submissions.";
  return `Up to ${limit} ${limit === 1 ? "submission" : "submissions"} per exercise. Submissions that fail or are cancelled don’t count.`;
}

/** What happens to work submitted after the learner's time is up. */
export function latePolicyText(policy: LateSubmissionPolicy) {
  return policy === "accept_unscored"
    ? "Submissions after your time is up are kept but not scored."
    : "Submissions after your time is up are not accepted.";
}

/** The points a contest exercise adds to the total, weight included. */
export function exercisePointsText(
  exercise: Pick<IContestExercise, "maximumScore" | "scoringWeight">,
) {
  const points = `${exercise.maximumScore} ${exercise.maximumScore === 1 ? "point" : "points"}`;
  return exercise.scoringWeight === 1
    ? points
    : `${points} × ${exercise.scoringWeight}`;
}

export type RegistrationOffer =
  "register" | "closed" | "over" | "registered" | "competing" | "disqualified";

/**
 * What the learner can do about registering, read from the backend's contest and
 * participant statuses. Whether registering succeeds — window, eligibility, places —
 * is the backend's answer, never decided here.
 */
export function registrationOffer(
  contest: Pick<IContest, "status">,
  registration: IContestRegistration | null,
): RegistrationOffer {
  if (registration?.status === "disqualified") return "disqualified";
  if (registration?.status === "registered") return "registered";
  if (registration?.status === "active") return "competing";
  if (contest.status === "published" || contest.status === "active") {
    return "register";
  }
  return contest.status === "scheduled" ? "closed" : "over";
}

/** A registered learner may withdraw until their first submission, while the contest runs. */
export function canWithdraw(
  contest: Pick<IContest, "status">,
  registration: IContestRegistration | null,
) {
  return (
    registration?.status === "registered" &&
    ["published", "scheduled", "active"].includes(contest.status)
  );
}

const ENTRY_STATUSES: Record<ContestSubmissionStatus, StatusView> = {
  pending: { tone: "active", label: "Scoring" },
  scored: { tone: "success", label: "Scored" },
  unscored: { tone: "neutral", label: "Late, not scored" },
  rejected: { tone: "warning", label: "Not counted" },
};

/** Whether a contest submission counted toward the contest, as the backend decided. */
export function contestEntryStatus(
  status: ContestSubmissionStatus,
): StatusView {
  return ENTRY_STATUSES[status];
}

/** The learner's best points on one contest exercise, from their backend standing. */
export function exerciseStanding(
  standing: IContestStanding | null | undefined,
  contestExerciseId: string,
) {
  return standing?.exercises.find(
    (e) => e.contestExerciseId === contestExerciseId,
  );
}

/** Time left for people: "1:05:09", "4:07". */
export function formatCountdown(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = String(total % 60).padStart(2, "0");
  return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${s}` : `${m}:${s}`;
}
