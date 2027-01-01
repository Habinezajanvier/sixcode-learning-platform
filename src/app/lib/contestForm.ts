import type { ContestFormValues } from "@/app/lib/zod-schema";

type Option<T extends string> = { value: T; label: string };

export const CONTEST_VISIBILITY_OPTIONS: Option<ContestVisibility>[] = [
  { value: "public", label: "Public: listed for every eligible learner" },
  { value: "private", label: "Private: joined with an invite code" },
];

export const LEADERBOARD_OPTIONS: Option<LeaderboardVisibility>[] = [
  { value: "live", label: "Live: everyone's standings while it runs" },
  { value: "after_end", label: "After the end: own standing until then" },
  { value: "hidden", label: "Hidden: each learner sees only their own" },
];

export const LATE_POLICY_OPTIONS: Option<LateSubmissionPolicy>[] = [
  { value: "accept_unscored", label: "Keep late submissions, unscored" },
  { value: "reject", label: "Refuse late submissions" },
];

export const SCORING_OPTIONS: Option<ContestScoringStrategy>[] = [
  { value: "best_submission", label: "Best submission per exercise" },
];

const pad = (n: number) => String(n).padStart(2, "0");

/** A timestamp as a `datetime-local` value in the device's time zone. */
export function toLocalInput(iso: string | null | undefined): string {
  if (!iso) return "";
  const d = new Date(iso);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** A `datetime-local` value (device time zone) as an ISO timestamp, or null when empty. */
export function fromLocalInput(value: string): string | null {
  return value ? new Date(value).toISOString() : null;
}

const text = (n: number | null | undefined) => (n == null ? "" : String(n));
const count = (value: string) => (value ? Number(value) : null);

/** The form's starting values: the contest's own, or the backend's defaults. */
export function contestFormValues(
  contest?: IManagedContest,
): ContestFormValues {
  return {
    title: contest?.title ?? "",
    description: contest?.description ?? "",
    instructions: contest?.instructions ?? "",
    registrationStartAt: toLocalInput(contest?.registrationStartAt),
    registrationEndAt: toLocalInput(contest?.registrationEndAt),
    startAt: toLocalInput(contest?.startAt),
    endAt: toLocalInput(contest?.endAt),
    durationMinutes: text(contest?.durationMinutes),
    visibility: contest?.visibility ?? "public",
    maxParticipants: text(contest?.maxParticipants),
    learningPathId: contest?.learningPathId ?? "",
    submissionLimit: text(contest?.submissionLimit),
    lateSubmissionPolicy: contest?.lateSubmissionPolicy ?? "accept_unscored",
    leaderboardVisibility: contest?.leaderboardVisibility ?? "live",
    scoringStrategy: contest?.scoringStrategy ?? "best_submission",
  };
}

/** The request body; cleared optional settings are sent as null. */
export function contestBody(values: ContestFormValues): ContestBody {
  return {
    title: values.title,
    description: values.description,
    instructions: values.instructions,
    registrationStartAt: fromLocalInput(values.registrationStartAt),
    registrationEndAt: fromLocalInput(values.registrationEndAt),
    startAt: fromLocalInput(values.startAt)!,
    endAt: fromLocalInput(values.endAt)!,
    durationMinutes: count(values.durationMinutes),
    visibility: values.visibility,
    maxParticipants: count(values.maxParticipants),
    learningPathId: values.learningPathId || null,
    submissionLimit: count(values.submissionLimit),
    lateSubmissionPolicy: values.lateSubmissionPolicy,
    leaderboardVisibility: values.leaderboardVisibility,
    scoringStrategy: values.scoringStrategy,
  };
}

export type ContestAction = "publish" | "unpublish" | "cancel" | "delete";

/**
 * The lifecycle actions to offer for a status. Whether one succeeds is the
 * backend's answer: it also checks the start time and registrations.
 */
export function contestActions(status: ContestStatus): ContestAction[] {
  switch (status) {
    case "draft":
      return ["publish", "cancel", "delete"];
    case "published":
    case "scheduled":
      return ["unpublish", "cancel"];
    case "cancelled":
      return ["delete"];
    default:
      return [];
  }
}

/**
 * What would stop the backend publishing this draft: it needs exercises, each
 * published, assessed and offered in a language. `languageCounts` holds each
 * exercise's number of languages once loaded; an exercise not yet loaded isn't flagged.
 */
export function contestReadiness(
  contest: IManagedContest,
  languageCounts: Partial<Record<string, number>> = {},
): string[] {
  if (!contest.exercises.length) {
    return ["Add at least one exercise before publishing."];
  }
  return contest.exercises.flatMap(({ exercise }) => [
    ...(exercise.status !== "published"
      ? [`"${exercise.title}" isn't published.`]
      : []),
    ...(!exercise.assessmentProfileId
      ? [`"${exercise.title}" has no assessment profile.`]
      : []),
    ...(languageCounts[exercise.id] === 0
      ? [`"${exercise.title}" has no language.`]
      : []),
  ]);
}
