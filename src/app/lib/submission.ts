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

// The backend moves these on by itself; awaiting review waits on a person instead.
const IN_PROGRESS = new Set<SubmissionStatus>([
  "pending",
  "queued",
  "running",
  "executed",
  "assessing",
]);
const CANCELLABLE = new Set<SubmissionStatus>(["pending", "queued", "running"]);

/** Whether the backend is still executing or assessing the submission. */
export function isSubmissionInProgress(status: SubmissionStatus) {
  return IN_PROGRESS.has(status);
}

/** Whether the learner may still cancel it; the backend refuses once it has executed. */
export function canCancelSubmission(status: SubmissionStatus) {
  return CANCELLABLE.has(status);
}

/**
 * How long to wait before asking about an in-progress submission again: quick at
 * first, when most finish, then easing off to every 5 seconds.
 */
export function submissionPollDelay(polls: number) {
  return Math.min(1000 * 1.5 ** polls, 5000);
}

/** The workspace as the backend executes it: every file, with the learner's edits. */
export function submissionSnapshot(
  files: IExerciseFile[],
  read: (path: string) => string | undefined,
): ISourceFile[] {
  return files.map((file) => ({
    path: file.filePath,
    content: read(file.filePath) ?? file.content,
  }));
}
