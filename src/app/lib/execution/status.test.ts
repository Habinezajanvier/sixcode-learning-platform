import { describe, expect, it } from "vitest";
import { runStatus } from "./status";
import type { ExecutionPlan, RunResult, RunStatus } from "./types";

const consolePlan: ExecutionPlan = {
  mode: "console",
  entry: "index.js",
  runtime: "javascript",
  compile: false,
};
const result = (status: RunStatus): RunResult => ({
  status,
  lines: [],
  errors: [],
  durationMs: 1,
});

describe("runStatus", () => {
  it("says nothing before a run", () => {
    expect(runStatus("idle", null, null)).toBeNull();
  });

  it("names what a run is waiting on", () => {
    expect(runStatus("compiling", null, consolePlan)?.label).toBe("Compiling");
    expect(
      runStatus("compiling", null, { ...consolePlan, runtime: "python" })
        ?.label,
    ).toBe("Starting Python");
    expect(runStatus("running", null, consolePlan)).toEqual({
      tone: "active",
      label: "Running",
    });
  });

  it("reads a loaded page as live, not finished", () => {
    const page: ExecutionPlan = { mode: "preview", entry: "a", html: null };
    expect(runStatus("idle", result("succeeded"), page)?.label).toBe(
      "Page live",
    );
    expect(runStatus("idle", result("succeeded"), consolePlan)?.label).toBe(
      "Finished",
    );
  });

  it("keeps a runner failure apart from the learner's errors", () => {
    expect(runStatus("idle", result("unavailable"), consolePlan)).toEqual({
      tone: "warning",
      label: "Couldn't start",
    });
    expect(runStatus("idle", result("compile-error"), consolePlan)?.tone).toBe(
      "error",
    );
  });
});
