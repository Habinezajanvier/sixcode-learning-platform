import { useCallback, useEffect, useRef, useState } from "react";
import {
  RUNNABLE_LANGUAGES,
  runJavaScript,
  type RunResult,
} from "@/app/lib/codeRunner";

type Drafts = Record<string, string>;

const draftKey = (exerciseId: number) => `exercise-draft:${exerciseId}`;

const starterDrafts = (exercise: IExerciseDetail): Drafts =>
  Object.fromEntries(exercise.files.map((f) => [f.name, f.starterCode]));

// Starter code is the fallback per file, so a file added to the exercise after a
// draft was saved still opens with its starter code.
function loadDrafts(exercise: IExerciseDetail): Drafts {
  const stored = localStorage.getItem(draftKey(exercise.id));
  const saved = stored ? (JSON.parse(stored) as Drafts) : {};
  return { ...starterDrafts(exercise), ...saved };
}

/**
 * The learner's working copy of an exercise: the open file and an edited draft per
 * file, saved locally so a reload never loses work.
 */
export function useExerciseWorkspace(exercise: IExerciseDetail) {
  const [drafts, setDrafts] = useState(() => loadDrafts(exercise));
  // Monaco reports edits outside React's event system, so state can lag a keystroke
  // behind; Run reads this ref, which is updated synchronously on every edit.
  const latest = useRef(drafts);
  const [activeFileName, setActiveFileName] = useState(exercise.entryFile);

  useEffect(() => {
    localStorage.setItem(draftKey(exercise.id), JSON.stringify(drafts));
  }, [exercise.id, drafts]);

  const activeFile =
    exercise.files.find((f) => f.name === activeFileName) ?? exercise.files[0];

  const commit = useCallback((next: Drafts) => {
    latest.current = next;
    setDrafts(next);
  }, []);

  const updateActiveFile = useCallback(
    (code: string) => commit({ ...latest.current, [activeFile.name]: code }),
    [commit, activeFile.name],
  );

  const readDraft = useCallback((name: string) => latest.current[name], []);

  const isDirty = exercise.files.some((f) => drafts[f.name] !== f.starterCode);

  return {
    drafts,
    activeFile,
    setActiveFileName,
    updateActiveFile,
    readDraft,
    isDirty,
    resetAll: () => commit(starterDrafts(exercise)),
  };
}

/** Runs an exercise's entry file and keeps the latest result for the console. */
export function useCodeRunner(language: CodeLanguage) {
  const [result, setResult] = useState<RunResult | null>(null);
  const [isRunning, setIsRunning] = useState(false);

  const canRun = RUNNABLE_LANGUAGES.includes(language);

  const run = useCallback(
    async (code: string) => {
      if (!canRun) return;
      setIsRunning(true);
      setResult(await runJavaScript(code));
      setIsRunning(false);
    },
    [canRun],
  );

  return { result, isRunning, canRun, run, clear: () => setResult(null) };
}
