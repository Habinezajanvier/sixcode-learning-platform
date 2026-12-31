import type { ExecutionPlan, SourceFile } from "./types";

const SCRIPT = /\.(js|mjs|cjs|jsx|ts|tsx)$/i;
const NEEDS_COMPILER = /\.(jsx|ts|tsx)$/i;
const IMPORT =
  /\b(import|export)\b[^;]*\bfrom\s*["']|\bimport\s*\(|\brequire\s*\(/;
const REACT = /from\s*["']react(-dom)?(\/[\w-]+)?["']/;

/**
 * Whether a script must go through esbuild: TypeScript or JSX, or code that imports
 * the learner's other files. Plain JavaScript runs as written.
 */
export function needsCompiler(file: SourceFile, files: SourceFile[]) {
  if (NEEDS_COMPILER.test(file.path)) return true;
  const scripts = files.filter((f) => SCRIPT.test(f.path));
  return (
    IMPORT.test(file.content) &&
    (scripts.length > 1 || REACT.test(file.content))
  );
}

/**
 * How to run a workspace in the browser, or `null` when it can't run there. A page
 * (an `.html` file, or React code) renders in a preview; other scripts and Python
 * print to the console. Plain single-file JavaScript skips the compiler, which is a
 * large download. Call it only for browser-runtime profiles.
 */
export function executionPlan(
  files: SourceFile[],
  entryPath: string | undefined,
): ExecutionPlan | null {
  const entry = files.find((f) => f.path === entryPath);
  if (!entry) return null;

  // Before the page check: a Python workspace may hold HTML as plain data.
  if (/\.py$/i.test(entry.path)) {
    return {
      mode: "console",
      entry: entry.path,
      runtime: "python",
      compile: false,
    };
  }

  const html =
    (entry.path.toLowerCase().endsWith(".html") ? entry : undefined) ??
    files.find((f) => f.path.toLowerCase() === "index.html") ??
    files.find((f) => f.path.toLowerCase().endsWith(".html"));
  if (html) return { mode: "preview", entry: entry.path, html: html.path };

  if (!SCRIPT.test(entry.path)) return null;
  if (REACT.test(entry.content) || /\.(jsx|tsx)$/i.test(entry.path)) {
    return { mode: "preview", entry: entry.path, html: null };
  }

  return {
    mode: "console",
    entry: entry.path,
    runtime: "javascript",
    compile: needsCompiler(entry, files),
  };
}
