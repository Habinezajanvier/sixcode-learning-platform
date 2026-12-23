/** The language an exercise opens in: the one marked default, else the first in order. */
export function defaultLanguage(
  exercise: IExerciseDetail,
): IExerciseLanguage | undefined {
  return exercise.languages.find((l) => l.isDefault) ?? exercise.languages[0];
}

/**
 * The files a learner works on in one language: the shared files plus that
 * language's own, where a language file replaces a shared one at the same path.
 * Sorted by path so tabs keep a stable order.
 */
export function languageFiles(
  exercise: IExerciseDetail,
  languageId: string | undefined,
): IExerciseFile[] {
  const own = exercise.files.filter((f) => f.exerciseLanguageId === languageId);
  const ownPaths = new Set(own.map((f) => f.filePath));
  const shared = exercise.files.filter(
    (f) => f.exerciseLanguageId === null && !ownPaths.has(f.filePath),
  );
  return [...shared, ...own].sort((a, b) =>
    a.filePath.localeCompare(b.filePath),
  );
}

/** The file execution starts from: the flagged entry point, else the first file. */
export function entryFile(files: IExerciseFile[]): IExerciseFile | undefined {
  return files.find((f) => f.isEntryPoint) ?? files[0];
}

/** Monaco language id for a file, falling back to its language's profile. */
export function editorLanguage(
  file: IExerciseFile,
  language: IExerciseLanguage | undefined,
): string {
  return (
    file.language ??
    language?.executionProfile.language ??
    "plaintext"
  ).toLowerCase();
}

/**
 * Whether the browser can run this language today. Only the JavaScript worker
 * runner exists until the sandboxed iframe runtime lands (Phase 5); everything
 * else waits for server-side execution.
 */
export function canRunInBrowser(language: IExerciseLanguage | undefined) {
  const profile = language?.executionProfile;
  return (
    profile?.runtimeType === "browser" &&
    profile.language.toLowerCase() === "javascript"
  );
}
