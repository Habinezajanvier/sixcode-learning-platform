import { useCallback, useEffect, useRef, useState } from "react";
import { runProgram, type RunHandle } from "@/app/lib/execution/engine";
import type {
  ConsoleLine,
  ExecutionError,
  ExecutionPlan,
  RunResult,
  SourceFile,
} from "@/app/lib/execution/types";
import type { RunPhase } from "@/app/lib/execution/status";

/**
 * Runs the learner's workspace in a sandbox and keeps the latest run: console lines
 * as they arrive, then its result. A new run, clearing, or leaving the page stops the
 * previous one and removes its sandbox. Attach `previewRef` to where previews render.
 * Clearing the console keeps the run (a live page goes on); `reload` reruns the last
 * run's code, whatever has been edited since.
 */
export function useCodeRunner() {
  const [lines, setLines] = useState<ConsoleLine[]>([]);
  const [result, setResult] = useState<RunResult | null>(null);
  const [phase, setPhase] = useState<RunPhase>("idle");
  const [ranPlan, setRanPlan] = useState<ExecutionPlan | null>(null);
  // Problems found before or around the run (compile, timeout, setup); runtime errors
  // are console lines. Kept apart from `result` so the console can be cleared.
  const [errors, setErrors] = useState<ExecutionError[]>([]);
  const lastRun = useRef<{ plan: ExecutionPlan; files: SourceFile[] } | null>(
    null,
  );
  const handle = useRef<RunHandle | null>(null);
  // Counts runs, so a stopped run's late output can't land in the next one's.
  const runId = useRef(0);
  const previewRef = useRef<HTMLDivElement>(null);

  const stop = useCallback(() => {
    runId.current += 1;
    handle.current?.stop();
    handle.current = null;
  }, []);

  useEffect(() => stop, [stop]);

  const run = useCallback(
    (plan: ExecutionPlan, files: SourceFile[]) => {
      stop();
      const id = runId.current;
      const isCurrent = () => runId.current === id;
      lastRun.current = { plan, files };
      setLines([]);
      setErrors([]);
      setResult(null);
      setRanPlan(plan);
      setPhase("compiling");
      const current = runProgram(plan, files, {
        previewContainer: previewRef.current,
        onStart: () => {
          if (isCurrent()) setPhase("running");
        },
        onLine: (line) => {
          if (isCurrent()) setLines((prev) => [...prev, line]);
        },
      });
      handle.current = current;
      void current.result.then((settled) => {
        if (!isCurrent()) return;
        setResult(settled);
        setErrors(settled.errors.filter((e) => e.kind !== "runtime"));
        setPhase("idle");
        // A finished console program has nothing left to stop; a preview stays live.
        if (plan.mode === "console") handle.current = null;
      });
    },
    [stop],
  );

  const clear = useCallback(() => {
    stop();
    lastRun.current = null;
    setLines([]);
    setErrors([]);
    setResult(null);
    setRanPlan(null);
    setPhase("idle");
  }, [stop]);

  const clearConsole = useCallback(() => {
    setLines([]);
    setErrors([]);
  }, []);

  const reload = useCallback(() => {
    if (lastRun.current) run(lastRun.current.plan, lastRun.current.files);
  }, [run]);

  const cancel = useCallback(() => {
    handle.current?.stop();
  }, []);

  return {
    lines,
    errors,
    result,
    phase,
    isRunning: phase !== "idle",
    /** The plan of the run on screen, if any. */
    ranPlan,
    previewRef,
    run,
    /** Stops the current run but keeps its output. */
    stop: cancel,
    /** Stops the run and forgets it, as if nothing had run. */
    clear,
    clearConsole,
    reload,
  };
}
