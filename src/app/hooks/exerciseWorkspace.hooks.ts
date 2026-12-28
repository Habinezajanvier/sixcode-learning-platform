import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { runJavaScript, type RunResult } from "@/app/lib/codeRunner";
import { defaultLanguage, entryFile, languageFiles } from "@/app/lib/exercise";

/** Edited source per file path. */
type Drafts = Record<string, string>;

const draftKey = (exerciseId: string, languageId: string | undefined) =>
  `exercise-draft:${exerciseId}:${languageId ?? "none"}`;

const starterDrafts = (files: IExerciseFile[]): Drafts =>
  Object.fromEntries(files.map((f) => [f.filePath, f.content]));

// Starter code is the fallback per file, so a file added to the exercise after a
// draft was saved still opens with its starter code.
function loadDrafts(key: string, files: IExerciseFile[]): Drafts {
  const stored = localStorage.getItem(key);
  const saved = stored ? (JSON.parse(stored) as Drafts) : {};
  return { ...starterDrafts(files), ...saved };
}

/**
 * The learner's working copy of an exercise in its default language: the open file
 * and an edited draft per file, saved locally so a reload never loses work.
 */
export function useExerciseWorkspace(exercise: IExerciseDetail) {
  const language = defaultLanguage(exercise);
  const files = useMemo(
    () => languageFiles(exercise, language?.id),
    [exercise, language?.id],
  );
  const entry = entryFile(files);
  const key = draftKey(exercise.id, language?.id);

  const [drafts, setDrafts] = useState(() => loadDrafts(key, files));
  // Monaco reports edits outside React's event system, so state can lag a keystroke
  // behind; Run reads this ref, which is updated synchronously on every edit.
  const latest = useRef(drafts);
  const [activePath, setActivePath] = useState(entry?.filePath);

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(drafts));
  }, [key, drafts]);

  const activeFile = files.find((f) => f.filePath === activePath) ?? files[0];

  const commit = useCallback((next: Drafts) => {
    latest.current = next;
    setDrafts(next);
  }, []);

  const activeFilePath = activeFile?.filePath;
  const updateActiveFile = useCallback(
    (code: string) => {
      if (activeFilePath) commit({ ...latest.current, [activeFilePath]: code });
    },
    [commit, activeFilePath],
  );

  const readDraft = useCallback((path: string) => latest.current[path], []);

  const isDirty = files.some((f) => drafts[f.filePath] !== f.content);

  return {
    language,
    files,
    entry,
    drafts,
    activeFile,
    setActivePath,
    updateActiveFile,
    readDraft,
    isDirty,
    resetAll: () => commit(starterDrafts(files)),
  };
}

/** Runs browser-executable code and keeps the latest result for the console. */
export function useCodeRunner(canRun: boolean) {
  const [result, setResult] = useState<RunResult | null>(null);
  const [isRunning, setIsRunning] = useState(false);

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

/** Runs the code on Ctrl/⌘ + Enter, even while the editor has focus. */
export function useRunShortcut(run: () => void) {
  // Capture phase, because Monaco claims Ctrl/⌘+Enter before the event bubbles.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
        event.preventDefault();
        event.stopPropagation();
        run();
      }
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [run]);
}
