import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { runProgram, type RunHandle } from "@/app/lib/execution/engine";
import { executionPlan } from "@/app/lib/execution/plan";
import type {
  ConsoleLine,
  ExecutionPlan,
  RunResult,
  SourceFile,
} from "@/app/lib/execution/types";
import { canRunInBrowser } from "@/app/lib/exercise";

/** Where a run is: compiling (esbuild loads on first use), then running. */
export type RunPhase = "idle" | "compiling" | "running";

/**
 * Runs the learner's workspace in a sandbox and keeps the latest run: console lines
 * as they arrive, then its result. A new run, clearing, or leaving the page stops the
 * previous one and removes its sandbox. Attach `previewRef` to where previews render.
 */
export function useCodeRunner() {
  const [lines, setLines] = useState<ConsoleLine[]>([]);
  const [result, setResult] = useState<RunResult | null>(null);
  const [phase, setPhase] = useState<RunPhase>("idle");
  const [ranPlan, setRanPlan] = useState<ExecutionPlan | null>(null);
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
      setLines([]);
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
        setPhase("idle");
        // A finished console program has nothing left to stop; a preview stays live.
        if (plan.mode === "console") handle.current = null;
      });
    },
    [stop],
  );

  const clear = useCallback(() => {
    stop();
    setLines([]);
    setResult(null);
    setRanPlan(null);
    setPhase("idle");
  }, [stop]);

  const cancel = useCallback(() => {
    handle.current?.stop();
  }, []);

  return {
    lines,
    result,
    phase,
    isRunning: phase !== "idle",
    /** The plan of the run on screen, if any. */
    ranPlan,
    previewRef,
    run,
    /** Stops the current run but keeps its output. */
    stop: cancel,
    clear,
  };
}

interface RunnableWorkspace {
  language?: IExerciseLanguage;
  files: IExerciseFile[];
  entry?: IExerciseFile;
  drafts: Record<string, string>;
  readDraft: (path: string) => string | undefined;
}

const sources = (
  files: IExerciseFile[],
  read: (path: string) => string | undefined,
): SourceFile[] =>
  files.map((f) => ({ path: f.filePath, content: read(f.filePath) ?? "" }));

/**
 * Runs an exercise workspace in the browser sandbox when its language allows it. The
 * plan follows the files as they are edited (a script that imports React renders a
 * page), and `run` reads the latest drafts, then calls `onRun` with the plan's mode.
 */
export function useWorkspaceRunner(
  { language, files, entry, drafts, readDraft }: RunnableWorkspace,
  onRun: (mode: ExecutionPlan["mode"]) => void,
) {
  const runner = useCodeRunner();
  const { isRunning, run: execute, ranPlan, result, phase } = runner;
  const browser = canRunInBrowser(language);
  const entryPath = entry?.filePath;

  const plan = useMemo(
    () =>
      browser
        ? executionPlan(
            sources(files, (path) => drafts[path]),
            entryPath,
          )
        : null,
    [browser, files, drafts, entryPath],
  );

  const run = useCallback(() => {
    if (!browser || isRunning) return;
    // Monaco's last keystroke may not have reached state yet; readDraft has it.
    const latest = sources(files, readDraft);
    const current = executionPlan(latest, entryPath);
    if (!current) return;
    onRun(current.mode);
    execute(current, latest);
  }, [browser, isRunning, files, readDraft, entryPath, execute, onRun]);

  return {
    ...runner,
    run,
    canRun: !!plan,
    preparingLabel:
      ranPlan?.mode === "console" && ranPlan.runtime === "python"
        ? "Starting Python…"
        : "Compiling…",
    hasPreview: plan?.mode === "preview" || ranPlan?.mode === "preview",
    isPreviewLive:
      ranPlan?.mode === "preview" &&
      (phase === "running" ||
        result?.status === "succeeded" ||
        result?.status === "runtime-error"),
  };
}
