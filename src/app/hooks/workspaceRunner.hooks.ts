import { useCallback, useMemo } from "react";
import { executionPlan } from "@/app/lib/execution/plan";
import { runStatus } from "@/app/lib/execution/status";
import type { ExecutionPlan, SourceFile } from "@/app/lib/execution/types";
import { canRunInBrowser } from "@/app/lib/exercise";
import { useCodeRunner } from "./codeRunner.hooks";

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

  const isPreviewLive =
    ranPlan?.mode === "preview" &&
    (phase === "running" ||
      result?.status === "succeeded" ||
      result?.status === "runtime-error");

  return {
    ...runner,
    run,
    canRun: !!plan,
    status: runStatus(phase, result, ranPlan),
    hasPreview: plan?.mode === "preview" || ranPlan?.mode === "preview",
    isPreviewLive,
  };
}

/** A workspace's runner, as `OutputPanel` and its parts read it. */
export type WorkspaceRunner = ReturnType<typeof useWorkspaceRunner>;
