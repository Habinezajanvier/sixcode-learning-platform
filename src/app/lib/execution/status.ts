import type { StatusView } from "@/app/lib/progress";
import type { ExecutionPlan, RunResult, RunStatus } from "./types";

/** Where a run is: compiling (esbuild loads on first use), then running. */
export type RunPhase = "idle" | "compiling" | "running";

const SETTLED: Record<RunStatus, StatusView> = {
  succeeded: { tone: "success", label: "Finished" },
  "runtime-error": { tone: "error", label: "Runtime error" },
  "compile-error": { tone: "error", label: "Didn't compile" },
  "timed-out": { tone: "error", label: "Timed out" },
  stopped: { tone: "neutral", label: "Stopped" },
  // The runner failed, which says nothing about the learner's code.
  unavailable: { tone: "warning", label: "Couldn't start" },
};

/**
 * How a run's progress reads to the learner, or `null` before anything has run. A
 * page that loaded is still running, so it reads as live rather than finished.
 */
export function runStatus(
  phase: RunPhase,
  result: RunResult | null,
  plan: ExecutionPlan | null,
): StatusView | null {
  const isPython = plan?.mode === "console" && plan.runtime === "python";
  if (phase === "compiling") {
    return {
      tone: "active",
      label: isPython ? "Starting Python" : "Compiling",
    };
  }
  if (phase === "running") return { tone: "active", label: "Running" };
  if (!result) return null;
  if (plan?.mode === "preview" && result.status === "succeeded") {
    return { tone: "success", label: "Page live" };
  }
  return SETTLED[result.status];
}
