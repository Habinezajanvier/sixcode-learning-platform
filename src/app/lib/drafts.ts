import type { WorkspaceState } from "./workspaceState";

/** Edited source per file path. */
export type Drafts = Record<string, string>;

/**
 * What a workspace saves: every file's source by path, and the starter files the
 * learner deleted, so a deleted file stays gone while a starter file the author adds
 * later still appears.
 */
export interface SavedWorkspace {
  files: Drafts;
  deleted: string[];
}

/**
 * Where an exercise's drafts are saved in this browser, one entry per language. A
 * contest keeps its own (`scope` is the contest's id), so practice code and contest
 * code never overwrite each other.
 */
export const draftKey = (
  exerciseId: string,
  languageId: string | undefined,
  scope?: string,
) =>
  scope
    ? `contest-draft:${scope}:${exerciseId}:${languageId ?? "none"}`
    : `exercise-draft:${exerciseId}:${languageId ?? "none"}`;

/** Every file at its starter code. */
export const starterDrafts = (files: IExerciseFile[]): Drafts =>
  Object.fromEntries(files.map((f) => [f.filePath, f.content]));

const isDrafts = (value: unknown): value is Drafts =>
  !!value &&
  typeof value === "object" &&
  Object.values(value).every((source) => typeof source === "string");

/**
 * A saved workspace, or `null` when the entry is not one. Reads the earlier format,
 * a bare map of path to source, too.
 */
export function parseDrafts(stored: string): SavedWorkspace | null {
  let saved: unknown;
  try {
    saved = JSON.parse(stored);
  } catch {
    return null;
  }
  if (isDrafts(saved)) return { files: saved, deleted: [] };
  if (!saved || typeof saved !== "object") return null;
  const { files, deleted } = saved as Partial<SavedWorkspace>;
  if (!isDrafts(files)) return null;
  return {
    files,
    deleted: Array.isArray(deleted)
      ? deleted.filter((path) => typeof path === "string")
      : [],
  };
}

/** The starter files the workspace still holds, then the saved source over their starter code. */
export function applySaved(
  starters: IExerciseFile[],
  saved: SavedWorkspace,
): WorkspaceState {
  const deleted = new Set(saved.deleted);
  const kept = starters.filter((f) => !deleted.has(f.filePath));
  return {
    drafts: { ...starterDrafts(kept), ...saved.files },
    deleted: saved.deleted,
  };
}

/**
 * The saved workspace laid over the starter code; `restored` says whether it differs
 * from the starter. An unreadable entry is copied aside rather than overwritten by
 * the next save.
 */
export function loadDrafts(key: string, starters: IExerciseFile[]) {
  const stored = localStorage.getItem(key);
  let saved: SavedWorkspace = { files: {}, deleted: [] };
  if (stored) {
    const parsed = parseDrafts(stored);
    if (parsed) saved = parsed;
    else localStorage.setItem(`${key}:unreadable`, stored);
  }
  const starterPaths = new Set(starters.map((f) => f.filePath));
  return {
    ...applySaved(starters, saved),
    restored:
      saved.deleted.length > 0 ||
      Object.entries(saved.files).some(
        ([path, source]) =>
          !starterPaths.has(path) ||
          starters.find((f) => f.filePath === path)!.content !== source,
      ),
  };
}

/** Saves the workspace; `false` when the browser refuses (storage full or blocked). */
export function saveDrafts(key: string, workspace: SavedWorkspace) {
  try {
    localStorage.setItem(key, JSON.stringify(workspace));
    return true;
  } catch {
    return false;
  }
}
