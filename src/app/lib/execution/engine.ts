import { normalizePath } from "@/app/lib/workspaceFiles";
import { compile } from "./compiler";
import { needsCompiler } from "./plan";
import { openSandbox, type Sandbox } from "./sandbox";
import {
  consoleDocument,
  linkedFiles,
  previewDocument,
} from "./sandboxDocuments";
import type {
  ConsoleLine,
  ExecutionError,
  ExecutionPlan,
  RunResult,
  RunStatus,
  SourceFile,
} from "./types";

const DEFAULT_TIMEOUT_MS = 5000;
const MAX_LINES = 1000;

export interface RunOptions {
  /** Where a preview renders; console programs run in a hidden sandbox on the page. */
  previewContainer?: HTMLElement | null;
  timeoutMs?: number;
  /** Every console line as it arrives, including a preview's after it has loaded. */
  onLine?: (line: ConsoleLine) => void;
  /** The program compiled and started. */
  onStart?: () => void;
}

export interface RunHandle {
  /** Settles when a console program ends, or a preview has loaded. */
  result: Promise<RunResult>;
  /** Ends the program and removes its sandbox. */
  stop: () => void;
}

type Prepared =
  | { ok: true; document: string; code?: string }
  | { ok: false; errors: ExecutionError[] };

const dirname = (path: string) => path.split("/").slice(0, -1).join("/");

async function prepareScript(files: SourceFile[], path: string) {
  const file = files.find((f) => f.path === path);
  if (file && !needsCompiler(file, files)) {
    return { ok: true as const, js: file.content, css: "" };
  }
  return compile(files, path);
}

async function prepare(
  plan: ExecutionPlan,
  files: SourceFile[],
): Promise<Prepared> {
  if (plan.mode === "console") {
    const output = await prepareScript(files, plan.entry);
    return output.ok
      ? { ok: true, document: consoleDocument(), code: output.js }
      : output;
  }

  const scripts = new Map<string, string>();
  const styles = new Map<string, string>();
  const errors: ExecutionError[] = [];
  const page = plan.html && files.find((f) => f.path === plan.html);
  const add = async (key: string, path: string) => {
    const output = await prepareScript(files, path);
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
  return {
    ok: true,
    document: previewDocument({
      html: page ? page.content : null,
      scripts,
      styles,
    }),
  };
}

/**
 * Runs a workspace in a sandbox: compiles it when it needs to, then runs a console
 * program to the end (or the timeout) or loads a preview page. Learner code never
 * runs in the app's own context.
 */
export function runProgram(
  plan: ExecutionPlan,
  files: SourceFile[],
  {
    previewContainer,
    timeoutMs = DEFAULT_TIMEOUT_MS,
    onLine,
    onStart,
  }: RunOptions = {},
): RunHandle {
  const lines: ConsoleLine[] = [];
  const errors: ExecutionError[] = [];
  let sandbox: Sandbox | undefined;
  let stopped = false;
  let settle: (status: RunStatus) => void = () => {};
  let startedAt = performance.now();

  const result = new Promise<RunResult>((resolve) => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    let settled = false;
    settle = (status) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if (
        plan.mode === "console" ||
        status === "timed-out" ||
        status === "stopped"
      ) {
        sandbox?.close();
      }
      resolve({
        status,
        lines,
        errors,
        durationMs: Math.round(performance.now() - startedAt),
      });
    };

    const push = (line: ConsoleLine) => {
      if (lines.length === MAX_LINES) {
        line = {
          level: "warn",
          text: `Output stopped after ${MAX_LINES} lines.`,
        };
      } else if (lines.length > MAX_LINES) return;
      lines.push(line);
      onLine?.(line);
    };

    void prepare(plan, files).then((prepared) => {
      if (stopped) return settle("stopped");
      if (!prepared.ok) {
        errors.push(...prepared.errors);
        return settle("compile-error");
      }
      // A preview with nowhere to render runs hidden, never loose on the page.
      const visible = plan.mode === "preview" && !!previewContainer;
      const container = visible ? previewContainer : document.body;
      startedAt = performance.now();
      onStart?.();
      timer = setTimeout(() => {
        errors.push({
          kind: "timeout",
          message: `Stopped after ${timeoutMs / 1000}s. Check for a loop that never ends.`,
        });
        settle("timed-out");
      }, timeoutMs);

      sandbox = openSandbox({
        document: prepared.document,
        code: prepared.code,
        container,
        visible,
        onMessage: (message) => {
          if (message.type === "line")
            push({ level: message.level, text: message.text });
          else if (message.type === "error") {
            errors.push({ kind: "runtime", message: message.message });
            push({ level: "error", text: message.message });
          } else {
            settle(errors.length ? "runtime-error" : "succeeded");
          }
        },
      });
    });
  });

  return {
    result,
    stop: () => {
      stopped = true;
      settle("stopped");
      sandbox?.close();
    },
  };
}
