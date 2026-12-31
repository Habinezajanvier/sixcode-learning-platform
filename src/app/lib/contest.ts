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
