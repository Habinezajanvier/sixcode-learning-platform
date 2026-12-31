import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { runJavaScript, type RunResult } from "@/app/lib/codeRunner";
import {
  draftKey,
  type Drafts,
  loadDrafts,
  parseDrafts,
  saveDrafts,
  starterDrafts,
} from "@/app/lib/drafts";
import { defaultLanguage, entryFile, languageFiles } from "@/app/lib/exercise";

/**
 * The learner's working copy of an exercise in one language (the default unless
 * another is given): the open file
 * and an edited draft per file, saved in this browser on every edit so leaving the
 * exercise, or reloading, never loses work. Tabs open on the same exercise stay in
 * step, so none saves an older copy over another's edits.
 */
export function useExerciseWorkspace(
  exercise: IExerciseDetail,
  languageId?: string,
) {
  const language =
    exercise.languages.find((l) => l.id === languageId) ??
    defaultLanguage(exercise);
  const files = useMemo(
    () => languageFiles(exercise, language?.id),
    [exercise, language?.id],
  );
  const entry = entryFile(files);
  const key = draftKey(exercise.id, language?.id);

  const [initial] = useState(() => loadDrafts(key, files));
  const [drafts, setDrafts] = useState(initial.drafts);
  const [saveFailed, setSaveFailed] = useState(false);
  const [syncedFromOtherTab, setSyncedFromOtherTab] = useState(false);
  // Monaco reports edits outside React's event system, so state can lag a keystroke
  // behind; Run reads this ref, which is updated synchronously on every edit.
  const latest = useRef(drafts);
  const [activePath, setActivePath] = useState(entry?.filePath);

  const activeFile = files.find((f) => f.filePath === activePath) ?? files[0];

  const commit = useCallback(
    (next: Drafts) => {
      latest.current = next;
      setDrafts(next);
      setSaveFailed(!saveDrafts(key, next));
    },
    [key],
  );

  // Another tab saved this exercise: take its edits, so this tab's older copy is never
  // saved over them. Skipped while this tab can't save, since its edits exist only here.
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.storageArea !== localStorage || event.key !== key) return;
      if (event.newValue === null || saveFailed) return;
      const incoming = parseDrafts(event.newValue);
      if (!incoming) return;
      latest.current = { ...starterDrafts(files), ...incoming };
      setDrafts(latest.current);
      setSyncedFromOtherTab(true);
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [key, files, saveFailed]);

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
    /** Opened with edits saved by an earlier visit. */
    restored: initial.restored,
    /** The browser refused the last save (storage full or blocked). */
    saveFailed,
    /** Edits made in another tab were brought into this one. */
    syncedFromOtherTab,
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

/**
 * IDE shortcuts that work even while the editor has focus: Ctrl/⌘ + Enter runs the
 * code, and Ctrl/⌘ + S is swallowed, since work saves as you type and the browser
 * would otherwise offer to save the page.
 */
export function useIdeShortcuts(run: () => void) {
  // Capture phase, because Monaco claims these keys before the event bubbles.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!(event.metaKey || event.ctrlKey)) return;
      if (event.key === "Enter") {
        event.preventDefault();
        event.stopPropagation();
        run();
      } else if (event.key.toLowerCase() === "s" && !event.altKey) {
        event.preventDefault();
      }
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [run]);
}

const languageKey = (exerciseId: string) => `exercise-language:${exerciseId}`;

/**
 * The language the learner works in, remembered per exercise in this browser. A
 * remembered language the exercise no longer offers falls back to its default.
 */
export function useExerciseLanguage(exercise: IExerciseDetail) {
  const [languageId, setLanguageId] = useState(() => {
    const stored = localStorage.getItem(languageKey(exercise.id));
    return exercise.languages.some((l) => l.id === stored)
      ? stored!
      : defaultLanguage(exercise)?.id;
  });

  const choose = (id: string) => {
    setLanguageId(id);
    try {
      localStorage.setItem(languageKey(exercise.id), id);
    } catch {
      // The choice still applies for this visit.
    }
  };

  return [languageId, choose] as const;
}
