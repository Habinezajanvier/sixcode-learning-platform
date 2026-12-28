import type { StatusView } from "./progress";

const STATUS: Record<SubmissionStatus, StatusView> = {
  pending: { tone: "neutral", label: "Pending" },
  queued: { tone: "neutral", label: "Queued" },
  running: { tone: "active", label: "Running" },
  executed: { tone: "active", label: "Executed" },
  assessing: { tone: "active", label: "Assessing" },
  awaiting_review: { tone: "info", label: "Awaiting review" },
  accepted: { tone: "success", label: "Accepted" },
  rejected: { tone: "error", label: "Rejected" },
  // The platform could not run or assess it, which says nothing about the code.
  failed: { tone: "warning", label: "Couldn't be checked" },
  cancelled: { tone: "neutral", label: "Cancelled" },
};

/** How a submission's status reads to the learner. */
export function submissionStatus(status: SubmissionStatus): StatusView {
  return STATUS[status] ?? { tone: "neutral", label: status };
}
