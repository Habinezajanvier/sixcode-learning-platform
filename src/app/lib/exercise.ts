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

// Backend language names that differ from Monaco's ids.
const MONACO_IDS: Record<string, string> = {
  "c++": "cpp",
  "c#": "csharp",
  golang: "go",
  node: "javascript",
  nodejs: "javascript",
  bash: "shell",
  sh: "shell",
};

const EXTENSIONS: Record<string, string> = {
  js: "javascript",
  mjs: "javascript",
  cjs: "javascript",
  jsx: "javascript",
  ts: "typescript",
  tsx: "typescript",
  py: "python",
  html: "html",
  htm: "html",
  css: "css",
  scss: "scss",
  less: "less",
  json: "json",
  md: "markdown",
  java: "java",
  c: "c",
  h: "c",
  cpp: "cpp",
  cc: "cpp",
  hpp: "cpp",
  cs: "csharp",
  go: "go",
  rs: "rust",
  rb: "ruby",
  php: "php",
  sql: "sql",
  sh: "shell",
  yml: "yaml",
  yaml: "yaml",
  xml: "xml",
  txt: "plaintext",
};

// Monaco ships formatters for the web languages; `lib/monaco.ts` adds Ruff for Python.
const FORMATTABLE = new Set([
  "python",
  "javascript",
  "typescript",
  "json",
  "css",
  "scss",
  "less",
  "html",
]);

/** Whether the editor can format files of this Monaco language. */
export function canFormat(monacoId: string) {
  return FORMATTABLE.has(monacoId);
}

/** Monaco's id for a backend language name, e.g. "C++" → "cpp". */
export function monacoLanguage(name: string): string {
  const id = name.toLowerCase();
  return MONACO_IDS[id] ?? id;
}

/**
 * Monaco language id for a file: its own language, else its extension (a
 * `style.css` in a JavaScript exercise is CSS), else the exercise language's.
 */
export function editorLanguage(
  file: Pick<IExerciseFile, "filePath" | "language">,
  language: IExerciseLanguage | undefined,
): string {
  if (file.language) return monacoLanguage(file.language);
  const extension = file.filePath.split(".").pop()?.toLowerCase();
  if (extension && extension !== file.filePath.toLowerCase()) {
    const byExtension = EXTENSIONS[extension];
    if (byExtension) return byExtension;
  }
  return language
    ? monacoLanguage(language.executionProfile.language)
    : "plaintext";
}

/**
 * Whether this language runs in the browser sandbox (`lib/execution`); the files
 * then decide how (see `executionPlan`). Container profiles run on the server.
 */
export function canRunInBrowser(language: IExerciseLanguage | undefined) {
  return language?.executionProfile.runtimeType === "browser";
}

/**
 * Whether the backend can execute and assess this language. Browser profiles run
 * only in the learner's browser: the backend has no browser execution provider, so
 * a submission would fail. Whether the exercise is assessed at all, the backend
 * decides when the learner submits.
 */
export function canSubmit(language: IExerciseLanguage | undefined) {
  return language?.executionProfile.runtimeType === "container";
}
