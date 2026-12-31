import { normalizePath } from "@/app/lib/workspaceFiles";
import { compile, guardScripts } from "./compiler";
import { needsCompiler } from "./plan";
import { loadPythonRuntime } from "./pythonRuntime";
import {
  consoleDocument,
  inlineScripts,
  linkedFiles,
  previewDocument,
} from "./sandboxDocuments";
import type { ExecutionError, ExecutionPlan, SourceFile } from "./types";

/** A sandbox ready to open: its document, and the message that starts a console run. */
export type Prepared =
  | { ok: true; document: string; start?: Record<string, unknown> }
  | { ok: false; errors: ExecutionError[] };

const dirname = (path: string) => path.split("/").slice(0, -1).join("/");

const setupError = (message: string): Prepared => ({
  ok: false,
  errors: [{ kind: "setup", message }],
});

async function prepareConsole(
  plan: Extract<ExecutionPlan, { mode: "console" }>,
  files: SourceFile[],
): Promise<Prepared> {
  if (plan.runtime === "python") {
    try {
      const runtime = await loadPythonRuntime();
      return {
        ok: true,
        document: consoleDocument(),
        start: { type: "run-python", entry: plan.entry, files, runtime },
      };
    } catch {
      return setupError(
        "Python didn't download. Check your connection, then run again.",
      );
    }
  }
  const file = files.find((f) => f.path === plan.entry);
  // A console program runs in a worker, which the sandbox can end, so its loops
  // need no guard.
  const output =
    file && !needsCompiler(file, files)
      ? { ok: true as const, js: file.content }
      : await compile(files, plan.entry);
  return output.ok
    ? {
        ok: true,
        document: consoleDocument(),
        start: { type: "run", code: output.js },
      }
    : output;
}

/**
 * A page's scripts share a thread with it, so every one is loop-guarded: compiled
 * ones as they bundle, the rest (linked and inline) on their own.
 */
async function preparePreview(
  plan: Extract<ExecutionPlan, { mode: "preview" }>,
  files: SourceFile[],
): Promise<Prepared> {
  const scripts = new Map<string, string>();
  const plain = new Map<string, string>();
  const styles = new Map<string, string>();
  const errors: ExecutionError[] = [];
  const page = plan.html ? files.find((f) => f.path === plan.html) : undefined;

  const add = async (key: string, path: string) => {
    const file = files.find((f) => f.path === path);
    if (file && !needsCompiler(file, files)) {
      plain.set(key, file.content);
      return;
    }
    const output = await compile(files, path, { guardLoops: true });
    if (!output.ok) return errors.push(...output.errors);
    scripts.set(key, output.js);
    if (output.css) styles.set("", (styles.get("") ?? "") + output.css);
  };

  if (page) {
    const base = dirname(page.path);
    const resolve = (url: string) =>
      normalizePath(`${base}/${url.split(/[?#]/)[0]}`);
    const linked = linkedFiles(page.content);
    for (const href of linked.styles) {
      const css = files.find((f) => f.path === resolve(href));
      if (css) styles.set(href, css.content);
    }
    for (const src of linked.scripts) {
      const path = resolve(src);
      if (path && files.some((f) => f.path === path)) await add(src, path);
    }
  } else {
    await add("script", plan.entry);
  }

  if (errors.length) return { ok: false, errors };

  const inline = page ? inlineScripts(page.content) : [];
  const guarded = await guardScripts([...plain.values(), ...inline]);
  [...plain.keys()].forEach((key, i) => scripts.set(key, guarded[i]));

  return {
    ok: true,
    document: previewDocument({
      html: page ? page.content : null,
      scripts,
      styles,
      inline: guarded.slice(plain.size),
    }),
  };
}

/** Compiles, guards or downloads what a plan needs, then builds its sandbox document. */
export function prepare(
  plan: ExecutionPlan,
  files: SourceFile[],
): Promise<Prepared> {
  return plan.mode === "console"
    ? prepareConsole(plan, files)
    : preparePreview(plan, files);
}
