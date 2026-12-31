import type { Drafts } from "./drafts";
import { isLearnerFile, learnerFile, normalizePath } from "./workspaceFiles";

/** A workspace in memory: every file's source, and the starter files the learner deleted. */
export interface WorkspaceState {
  drafts: Drafts;
  deleted: string[];
}

const byPath = (a: IExerciseFile, b: IExerciseFile) =>
  a.filePath.localeCompare(b.filePath);

/** The workspace's files, by path: the starter files it still holds, then those the learner added. */
export function workspaceFiles(
  state: WorkspaceState,
  starters: IExerciseFile[],
  exercise: Pick<IExerciseDetail, "id">,
  languageId: string | null,
): IExerciseFile[] {
  const deleted = new Set(state.deleted);
  const kept = starters.filter((f) => !deleted.has(f.filePath));
  const keptPaths = new Set(kept.map((f) => f.filePath));
  const added = Object.keys(state.drafts)
    .filter((path) => !keptPaths.has(path))
    .map((path) => learnerFile(path, exercise, languageId));
  return [...kept, ...added].sort(byPath);
}

/** Whether the workspace differs from the starter: an edit, an added file or a deleted one. */
export const isWorkspaceDirty = (
  state: WorkspaceState,
  files: IExerciseFile[],
) =>
  state.deleted.length > 0 ||
  files.some((f) => isLearnerFile(f) || state.drafts[f.filePath] !== f.content);

// Deleting or renaming a starter file the workspace still holds must be remembered.
const removing = (
  state: WorkspaceState,
  starters: IExerciseFile[],
  path: string,
) =>
  !state.deleted.includes(path) && starters.some((f) => f.filePath === path)
    ? [...state.deleted, path]
    : state.deleted;

/** Adds an empty file; the path must pass `filePathProblem`. */
export function withFileAdded(
  state: WorkspaceState,
  path: string,
): WorkspaceState {
  return { ...state, drafts: { ...state.drafts, [normalizePath(path)!]: "" } };
}

/** Moves a file and its code to a new path; the path must pass `filePathProblem`. */
export function withFileRenamed(
  state: WorkspaceState,
  starters: IExerciseFile[],
  from: string,
  to: string,
): WorkspaceState {
  const { [from]: source = "", ...drafts } = state.drafts;
  return {
    drafts: { ...drafts, [normalizePath(to)!]: source },
    deleted: removing(state, starters, from),
  };
}

/** Removes a file and its code. */
export function withFileDeleted(
  state: WorkspaceState,
  starters: IExerciseFile[],
  path: string,
): WorkspaceState {
  const { [path]: _removed, ...drafts } = state.drafts;
  return { drafts, deleted: removing(state, starters, path) };
}
