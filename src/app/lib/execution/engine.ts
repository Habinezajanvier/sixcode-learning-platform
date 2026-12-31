import { openSandbox, type Sandbox } from "./sandbox";
import { prepare } from "./prepare";
import type {
  ConsoleLine,
  ExecutionError,
  ExecutionPlan,
  RunResult,
  RunStatus,
  SourceFile,
} from "./types";

const DEFAULT_TIMEOUT_MS = 5000;
// Pyodide downloads once (about 13 MB), then starts in a few seconds on each run.
const PYTHON_START_TIMEOUT_MS = 60_000;
const MAX_LINES = 1000;

export interface RunOptions {
  /** Where a preview renders; console programs run in a hidden sandbox on the page. */
  previewContainer?: HTMLElement | null;
  timeoutMs?: number;
  /** Every console line as it arrives, including a preview's after it has loaded. */
  onLine?: (line: ConsoleLine) => void;
  /** The learner's code starts: compiled, or Python loaded. */
  onStart?: () => void;
}

export interface RunHandle {
  /** Settles when a console program ends, or a preview has loaded. */
  result: Promise<RunResult>;
  /** Ends the program and removes its sandbox. */
  stop: () => void;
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

    const fail = (error: ExecutionError, status: RunStatus) => {
      errors.push(error);
      settle(status);
    };
    const startTimer = (ms: number, onExpire: () => void) => {
      clearTimeout(timer);
      timer = setTimeout(onExpire, ms);
    };
    const begin = () => {
      startedAt = performance.now();
      onStart?.();
      startTimer(timeoutMs, () =>
        fail(
          {
            kind: "timeout",
            message: `Stopped after ${timeoutMs / 1000}s. Check for a loop that never ends.`,
          },
          "timed-out",
        ),
      );
    };
    const isPython = plan.mode === "console" && plan.runtime === "python";

    void prepare(plan, files).then((prepared) => {
      if (stopped) return settle("stopped");
      if (!prepared.ok) {
        errors.push(...prepared.errors);
        const setupOnly = prepared.errors.every((e) => e.kind === "setup");
        return settle(setupOnly ? "unavailable" : "compile-error");
      }
      // A preview with nowhere to render runs hidden, never loose on the page.
      const visible = plan.mode === "preview" && !!previewContainer;
      const container = visible ? previewContainer : document.body;
      // Python's clock starts once it has loaded, so start-up never counts against the code.
      if (isPython) {
        startTimer(PYTHON_START_TIMEOUT_MS, () =>
          fail(
            {
              kind: "setup",
              message: "Python took too long to start. Run again.",
            },
            "unavailable",
          ),
        );
      } else {
        begin();
      }

      sandbox = openSandbox({
        document: prepared.document,
        start: prepared.start,
        container,
        visible,
        onMessage: (message) => {
          switch (message.type) {
            case "line":
              return push({ level: message.level, text: message.text });
            case "error":
              errors.push({ kind: "runtime", message: message.message });
              return push({ level: "error", text: message.message });
            case "started":
              return isPython ? begin() : undefined;
            case "unavailable":
              return fail(
                { kind: "setup", message: message.message },
                "unavailable",
              );
            default:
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
