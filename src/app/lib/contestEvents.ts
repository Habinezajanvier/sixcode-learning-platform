import { contestStatus } from "./contest";

const text = (value: unknown) =>
  typeof value === "string" && value.trim() ? value.trim() : null;

const statusLabel = (value: unknown) =>
  typeof value === "string"
    ? (contestStatus(value as ContestStatus)?.label ?? value)
    : null;

/**
 * One history entry in words. Event data names people only by id, so participants
 * and organisers are described, never identified.
 */
export function contestEventText(event: IContestEvent): string {
  const data = event.eventData;
  const reason = text(data.reason);
  const withReason = (base: string) => (reason ? `${base}: ${reason}` : base);
  switch (event.eventType) {
    case "contest_published": {
      const status = statusLabel(data.status);
      return status ? `Published (${status})` : "Published";
    }
    case "contest_unpublished":
      return "Unpublished, back to a draft";
    case "contest_cancelled":
      return withReason("Cancelled");
    case "status_changed": {
      const from = statusLabel(data.from);
      const to = statusLabel(data.to);
      return from && to ? `Moved from ${from} to ${to}` : "Status changed";
    }
    case "participant_registered":
      return "A learner registered";
    case "participant_withdrawn":
      return "A participant withdrew";
    case "participant_disqualified":
      return withReason("A participant was disqualified");
    case "participant_reinstated":
      return "A participant was reinstated";
    case "submission_received":
      return "A submission was received";
    case "score_updated":
      return "Scores were updated";
    case "results_finalized":
      return "Results were finalized";
    default:
      return String(event.eventType).replaceAll("_", " ");
  }
}

/** Whether a participant in this status can be disqualified or reinstated now. */
export function participantAction(
  status: ContestParticipantStatus,
  contest: ContestStatus,
): "disqualify" | "reinstate" | null {
  // The backend locks participants once results are final or the contest is cancelled.
  if (contest === "finalized" || contest === "cancelled") return null;
  if (status === "registered" || status === "active") return "disqualify";
  if (status === "disqualified") return "reinstate";
  return null;
}
