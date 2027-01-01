export type ResultsStage = "final" | "provisional";

/**
 * Whether a contest's results are final, provisional or not yet due, from the backend's
 * status: an ended contest is finalized once every submission is scored.
 */
export function resultsStage(
  contest: Pick<IContest, "status">,
): ResultsStage | null {
  if (contest.status === "finalized") return "final";
  if (contest.status === "ended") return "provisional";
  return null;
}

export type ParticipationOutcome =
  "absent" | "disqualified" | "unscored" | "scored";

/**
 * How the learner took part, from their registration and their line of the leaderboard:
 * never registered (or withdrew), disqualified, took part without a scored submission,
 * or scored.
 */
export function participationOutcome(
  registration: IContestRegistration | null | undefined,
  me: IContestStanding | null | undefined,
): ParticipationOutcome {
  if (!registration || registration.status === "withdrawn") return "absent";
  if (registration.status === "disqualified" || me?.disqualified) {
    return "disqualified";
  }
  return me && me.totalSubmissions > 0 ? "scored" : "unscored";
}

/** A rank for people: "#3", with "of 40" when the backend says how many were ranked. */
export function rankText(rank: number | null, ranked?: number) {
  if (rank === null) return "Unranked";
  return ranked ? `#${rank} of ${ranked}` : `#${rank}`;
}

/** A score against its maximum: "80 of 100 points". */
export function scoreText(score: number, maximum: number) {
  return `${score} of ${maximum} ${maximum === 1 ? "point" : "points"}`;
}
