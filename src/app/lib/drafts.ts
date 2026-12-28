/** Edited source per file path. */
export type Drafts = Record<string, string>;

/** Where an exercise's drafts are saved in this browser, one entry per language. */
export const draftKey = (exerciseId: string, languageId: string | undefined) =>
  `exercise-draft:${exerciseId}:${languageId ?? "none"}`;

/** Every file at its starter code. */
export const starterDrafts = (files: IExerciseFile[]): Drafts =>
  Object.fromEntries(files.map((f) => [f.filePath, f.content]));

/** A saved draft entry, or `null` when it is not one. */
export function parseDrafts(stored: string): Drafts | null {
  try {
    const saved: unknown = JSON.parse(stored);
    if (saved && typeof saved === "object") return saved as Drafts;
  } catch {
    // Not JSON: reported as unreadable below.
  }
  return null;
}

/**
 * The saved drafts laid over the starter code, so a file added to the exercise after
 * a draft was saved still opens with its starter code; `restored` says whether any
 * saved edit differs from the starter. An unreadable entry is copied aside rather
 * than overwritten by the next save.
 */
export function loadDrafts(key: string, files: IExerciseFile[]) {
  const stored = localStorage.getItem(key);
  let saved: Drafts = {};
  if (stored) {
    const parsed = parseDrafts(stored);
    if (parsed) saved = parsed;
    else localStorage.setItem(`${key}:unreadable`, stored);
  }
  return {
    drafts: { ...starterDrafts(files), ...saved },
    restored: files.some(
      (f) => f.filePath in saved && saved[f.filePath] !== f.content,
    ),
  };
}

/** Saves the drafts; `false` when the browser refuses (storage full or blocked). */
export function saveDrafts(key: string, drafts: Drafts) {
  try {
    localStorage.setItem(key, JSON.stringify(drafts));
    return true;
  } catch {
    return false;
  }
}
