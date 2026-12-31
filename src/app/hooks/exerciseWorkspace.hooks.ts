import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  applySaved,
  draftKey,
  loadDrafts,
  parseDrafts,
  saveDrafts,
  starterDrafts,
} from "@/app/lib/drafts";
import { defaultLanguage, entryFile, languageFiles } from "@/app/lib/exercise";
import { normalizePath } from "@/app/lib/workspaceFiles";
import {
  isWorkspaceDirty,
  withFileAdded,
  withFileDeleted,
  withFileRenamed,
  workspaceFiles,
  type WorkspaceState,
} from "@/app/lib/workspaceState";

/**
 * The learner's working copy of an exercise in one language (the default unless
 * another is given): its files, including ones the learner added, the open file and
 * an edited draft per file. Saved in this browser on every change so leaving the
 * exercise, or reloading, never loses work; tabs open on the same exercise stay in
 * step, so none saves an older copy over another's edits. `draftScope` keeps a
 * contest's copy apart from the practice one.
 */
export function useExerciseWorkspace(
  exercise: IExerciseDetail,
  languageId?: string,
  draftScope?: string,
) {
  const language =
    exercise.languages.find((l) => l.id === languageId) ??
    defaultLanguage(exercise);
  const starters = useMemo(
    () => languageFiles(exercise, language?.id),
    [exercise, language?.id],
  );
  const key = draftKey(exercise.id, language?.id, draftScope);

  const [initial] = useState(() => loadDrafts(key, starters));
  const [state, setState] = useState<WorkspaceState>(initial);
  const [saveFailed, setSaveFailed] = useState(false);
  const [syncedFromOtherTab, setSyncedFromOtherTab] = useState(false);
  // Monaco reports edits outside React's event system, so state can lag a keystroke
  // behind; Run and every change read this ref, which is updated synchronously.
  const latest = useRef(state);

  const files = useMemo(
    () => workspaceFiles(state, starters, exercise, language?.id ?? null),
    [state, starters, exercise, language?.id],
  );

  const entry = entryFile(files);
  const [activePath, setActivePath] = useState(entry?.filePath);
  const activeFile = files.find((f) => f.filePath === activePath) ?? files[0];

  const commit = useCallback(
    (next: WorkspaceState) => {
      latest.current = next;
      setState(next);
      setSaveFailed(
        !saveDrafts(key, { files: next.drafts, deleted: next.deleted }),
      );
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
      latest.current = applySaved(starters, incoming);
      setState(latest.current);
      setSyncedFromOtherTab(true);
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [key, starters, saveFailed]);

  const activeFilePath = activeFile?.filePath;
  const updateActiveFile = useCallback(
    (code: string) => {
      if (!activeFilePath) return;
      const { drafts, deleted } = latest.current;
      commit({ drafts: { ...drafts, [activeFilePath]: code }, deleted });
    },
    [commit, activeFilePath],
  );

  const readDraft = useCallback(
    (path: string) => latest.current.drafts[path],
    [],
  );

  const createFile = (path: string) => {
    commit(withFileAdded(latest.current, path));
    setActivePath(normalizePath(path)!);
  };

  const renameFile = (from: string, to: string) => {
    commit(withFileRenamed(latest.current, starters, from, to));
    if (activeFilePath === from) setActivePath(normalizePath(to)!);
  };

  const deleteFile = (path: string) =>
    commit(withFileDeleted(latest.current, starters, path));

  return {
    language,
    /** The files the author provided, whatever the learner has done since. */
    starters,
    files,
    entry,
    drafts: state.drafts,
    activeFile,
    setActivePath,
    updateActiveFile,
    readDraft,
    createFile,
    renameFile,
    deleteFile,
    isDirty: isWorkspaceDirty(state, files),
    /** Opened with edits saved by an earlier visit. */
    restored: initial.restored,
    /** The browser refused the last save (storage full or blocked). */
    saveFailed,
    /** Edits made in another tab were brought into this one. */
    syncedFromOtherTab,
    /** Back to the starter files and code; files the learner added are removed. */
    resetAll: () => {
      commit({ drafts: starterDrafts(starters), deleted: [] });
      setActivePath(entryFile(starters)?.filePath);
    },
  };
}

/** The working copy the IDE edits, runs and submits. */
export type ExerciseWorkspaceState = ReturnType<typeof useExerciseWorkspace>;
