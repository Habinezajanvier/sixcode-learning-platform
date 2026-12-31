import type { StatusView } from "./progress";

/** Where the server's execution of a submission stands, apart from its assessment. */
export type ExecutionStage =
  "pending" | "queued" | "running" | "executed" | "failed" | "cancelled";

/** The stages a submission passes through when nothing goes wrong, in order. */
export const EXECUTION_STEPS: ExecutionStage[] = [
  "pending",
  "queued",
  "running",
  "executed",
];

const STAGES: Record<ExecutionStage, StatusView & { description: string }> = {
  pending: {
    tone: "neutral",
    label: "Pending",
    description: "Your submission was received and is about to be queued.",
  },
  queued: {
    tone: "neutral",
    label: "Queued",
    description: "Waiting for a free runner on the server.",
  },
  running: {
    tone: "active",
    label: "Running",
    description: "Your code is running on the server.",
  },
  executed: {
    tone: "success",
    label: "Executed",
    description: "Your code finished running on the server.",
  },
  // The platform failed, not the code: never worded as the learner's mistake.
  failed: {
    tone: "warning",
    label: "Failed",
    description:
      "A problem on the platform stopped this submission from being checked. It says nothing about your code.",
  },
  cancelled: {
    tone: "neutral",
    label: "Cancelled",
    description: "This submission was cancelled before it finished running.",
  },
};

const PAST_EXECUTION = new Set<SubmissionStatus>([
  "executed",
  "assessing",
  "awaiting_review",
  "accepted",
  "rejected",
]);

/**
 * The execution stage from the backend's own statuses: the submission's, and its
 * latest execution job's. A submission that failed after its code ran (while being
 * assessed) still shows the run as executed.
 */
export function executionStage(
  submission: Pick<ISubmissionDetail, "status" | "execution">,
): ExecutionStage {
  const { status, execution } = submission;
  if (status === "cancelled") return "cancelled";
  if (PAST_EXECUTION.has(status) || execution?.status === "succeeded") {
    return "executed";
  }
  if (status === "failed") return "failed";
  if (status === "running" || execution?.status === "running") {
    return "running";
  }
  return status === "queued" ? "queued" : "pending";
}

/** How an execution stage reads to the learner. */
export function executionStageView(stage: ExecutionStage) {
  return STAGES[stage];
}

/** Kinds of trouble a server run can meet, the platform's own failures included. */
export type ExecutionIssue =
  | "compilation_error"
  | "runtime_error"
  | "time_limit"
  | "memory_limit"
  | "output_limit"
  | "infrastructure";

/** Each execution problem's name, as the learner reads it. */
export const EXECUTION_ISSUE_TITLES: Record<ExecutionIssue, string> = {
  compilation_error: "Compilation error",
  runtime_error: "Runtime error",
  time_limit: "Time limit exceeded",
  memory_limit: "Memory limit exceeded",
  output_limit: "Too much output",
  infrastructure: "Platform problem",
};

const TEST_ISSUES: Partial<Record<TestFailureReason, ExecutionIssue>> = {
  compilation_error: "compilation_error",
  runtime_error: "runtime_error",
  time_limit_exceeded: "time_limit",
  memory_limit_exceeded: "memory_limit",
  output_limit_exceeded: "output_limit",
  infrastructure_error: "infrastructure",
};

const ORDER: ExecutionIssue[] = [
  "infrastructure",
  "compilation_error",
  "runtime_error",
  "time_limit",
  "memory_limit",
  "output_limit",
];

export interface ExecutionIssueCount {
  issue: ExecutionIssue;
  /** Tests it affected, when the learner may see per-test results. */
  tests: number | null;
}

/**
 * What went wrong while the server ran the code, as the backend reports it: the
 * submission's failure, the assessment's failure reason, and each visible test's.
 * A wrong answer is an assessment result, not an execution problem, so it isn't
 * one of these. Platform problems come first and are never mixed into the rest.
 */
export function executionIssues(
  submission: Pick<ISubmissionDetail, "status" | "execution" | "assessment">,
): ExecutionIssueCount[] {
  const { assessment } = submission;
  const counts = new Map<ExecutionIssue, number | null>();
  const add = (issue: ExecutionIssue, tests: number | null = null) =>
    counts.set(
      issue,
      tests === null
        ? (counts.get(issue) ?? null)
        : (counts.get(issue) ?? 0) + tests,
    );

  if (submission.status === "failed" || assessment?.status === "error") {
    add("infrastructure");
  }
  if (assessment?.failureReason === "infrastructure_error")
    add("infrastructure");
  if (assessment?.failureReason === "compilation_error")
    add("compilation_error");
  if (assessment?.failureReason === "assessment_timeout") add("time_limit");
  for (const test of assessment?.testCases ?? []) {
    const issue = test.failureReason && TEST_ISSUES[test.failureReason];
    if (issue) add(issue, 1);
  }

  return ORDER.filter((issue) => counts.has(issue)).map((issue) => ({
    issue,
    tests: counts.get(issue) ?? null,
  }));
}

/** How long the server's run took, from its own start and finish times. */
export function executionDurationMs(
  execution: ISubmissionDetail["execution"],
): number | null {
  if (!execution?.startedAt || !execution.completedAt) return null;
  const ms =
    new Date(execution.completedAt).getTime() -
    new Date(execution.startedAt).getTime();
  return Number.isFinite(ms) && ms >= 0 ? ms : null;
}

/** A duration for people: `850 ms`, `1.4 s`. */
export function formatDuration(ms: number) {
  return ms < 1000 ? `${Math.round(ms)} ms` : `${(ms / 1000).toFixed(1)} s`;
}

/** Memory for people: `812 KB`, `24.5 MB`. */
export function formatMemory(kb: number) {
  return kb < 1024 ? `${Math.round(kb)} KB` : `${(kb / 1024).toFixed(1)} MB`;
}

/** What a run produced, from the test's `actual` result: printed output or a returned value. */
export function runOutput(
  actual: unknown,
): { kind: "output"; text: string } | { kind: "value"; text: string } | null {
  if (!actual || typeof actual !== "object") return null;
  if ("output" in actual && typeof actual.output === "string") {
    return { kind: "output", text: actual.output };
  }
  if ("value" in actual) {
    let text: string;
    try {
      text = JSON.stringify(actual.value, null, 2) ?? String(actual.value);
    } catch {
      text = String(actual.value);
    }
    return { kind: "value", text };
  }
  return null;
}

/** The execution problem a test's failure names, if it's one (a wrong answer isn't). */
export function testExecutionIssue(
  reason: TestFailureReason | null,
): ExecutionIssue | null {
  return (reason && TEST_ISSUES[reason]) ?? null;
}
