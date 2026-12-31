/** Most files a submission may carry (the backend's `ArrayMaxSize`). */
export const MAX_WORKSPACE_FILES = 100;
const MAX_PATH_LENGTH = 500;

/**
 * A relative path in its canonical form: `./src//a/../b.js` → `src/b.js`. Returns
 * `null` for a path that leaves the project.
 */
export function normalizePath(path: string): string | null {
  const parts: string[] = [];
  for (const part of path.trim().split("/")) {
    if (part === "" || part === ".") continue;
    if (part === "..") {
      if (!parts.length) return null;
      parts.pop();
    } else parts.push(part);
  }
  return parts.join("/");
}

/**
 * Why a learner can't use this path for a new or renamed file, or `null` when they
 * can. Mirrors the backend's submission checks, so a file accepted here is accepted
 * there; `existing` holds the workspace's other paths.
 */
export function filePathProblem(path: string, existing: string[]) {
  const trimmed = path.trim();
  if (!trimmed) return "Enter a file name.";
  if (trimmed.length > MAX_PATH_LENGTH)
    return `Keep the path under ${MAX_PATH_LENGTH} characters.`;
  if (trimmed.includes("\\") || trimmed.includes("\0"))
    return "Use / to separate folders.";
  if (trimmed.startsWith("/"))
    return "Use a path inside the project, without a leading /.";
  if (trimmed.endsWith("/")) return "End the path with a file name.";
  const normalized = normalizePath(trimmed);
  if (normalized === null) return "Use a path inside the project.";
  if (!normalized) return "Enter a file name.";
  if (existing.includes(normalized))
    return "A file with this path already exists.";
  return null;
}

/** Why a file can't be renamed or deleted, or `null` when it can. */
export function fileLockReason(file: IExerciseFile) {
  if (file.isEntryPoint) return "Your program starts from this file.";
  if (file.isRequired) return "This file is required.";
  if (file.isReadOnly) return "This file is read-only.";
  return null;
}

/** A file the learner added: no starter code and none of the starter flags. */
export function learnerFile(
  filePath: string,
  exercise: Pick<IExerciseDetail, "id">,
  exerciseLanguageId: string | null,
): IExerciseFile {
  return {
    id: `learner:${filePath}`,
    exerciseId: exercise.id,
    exerciseLanguageId,
    filePath,
    content: "",
    language: null,
    isEntryPoint: false,
    isReadOnly: false,
    isRequired: false,
    createdAt: "",
    updatedAt: "",
  };
}

/** Whether a workspace file was added by the learner rather than authored. */
export const isLearnerFile = (file: IExerciseFile) =>
  file.id.startsWith("learner:");

export interface FileTreeFolder {
  kind: "folder";
  name: string;
  path: string;
  children: FileTreeNode[];
}

export type FileTreeNode =
  FileTreeFolder | { kind: "file"; name: string; file: IExerciseFile };

/** Files arranged by folder, folders first, each level sorted by name. */
export function fileTree(files: IExerciseFile[]): FileTreeNode[] {
  const root: FileTreeFolder = {
    kind: "folder",
    name: "",
    path: "",
    children: [],
  };

  for (const file of files) {
    const parts = file.filePath.split("/");
    let folder = root;
    parts.slice(0, -1).forEach((name, index) => {
      const path = parts.slice(0, index + 1).join("/");
      let next = folder.children.find(
        (node): node is FileTreeFolder =>
          node.kind === "folder" && node.path === path,
      );
      if (!next) {
        next = { kind: "folder", name, path, children: [] };
        folder.children.push(next);
      }
      folder = next;
    });
    folder.children.push({ kind: "file", name: parts.at(-1)!, file });
  }

  const sort = (nodes: FileTreeNode[]): FileTreeNode[] =>
    nodes
      .map((node) =>
        node.kind === "folder"
          ? { ...node, children: sort(node.children) }
          : node,
      )
      .sort((a, b) =>
        a.kind === b.kind
          ? a.name.localeCompare(b.name)
          : a.kind === "folder"
            ? -1
            : 1,
      );
  return sort(root.children);
}
