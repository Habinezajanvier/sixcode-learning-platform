export type ConsoleLevel = "log" | "info" | "warn" | "error";

export interface ConsoleLine {
  level: ConsoleLevel;
  text: string;
}

export interface RunResult {
  lines: ConsoleLine[];
  durationMs: number;
}

/** Languages the browser can execute; the rest wait for the execution service. */
export const RUNNABLE_LANGUAGES: readonly CodeLanguage[] = ["javascript"];

const TIMEOUT_MS = 3000;

// Runs inside the worker: forwards console calls and reports when the code finishes.
const WORKER_SOURCE = `
const format = (v) => {
  if (typeof v === "string") return v;
  if (v instanceof Error) return v.name + ": " + v.message;
  try { return JSON.stringify(v) ?? String(v); } catch { return String(v); }
};
for (const level of ["log", "info", "warn", "error"]) {
  console[level] = (...args) =>
    postMessage({ type: "line", level, text: args.map(format).join(" ") });
}
onmessage = async (event) => {
  try {
    await new Function(event.data)();
  } catch (error) {
    postMessage({ type: "line", level: "error", text: format(error) });
  }
  postMessage({ type: "done" });
};
`;

type WorkerMessage =
  { type: "line"; level: ConsoleLevel; text: string } | { type: "done" };

/**
 * Executes JavaScript in a throwaway Web Worker — no DOM, no access to the page — and
 * collects its console output. Code that runs past the timeout is terminated, so an
 * infinite loop cannot freeze the tab.
 */
export function runJavaScript(code: string): Promise<RunResult> {
  const url = URL.createObjectURL(
    new Blob([WORKER_SOURCE], { type: "text/javascript" }),
  );
  const worker = new Worker(url);
  const lines: ConsoleLine[] = [];
  const startedAt = performance.now();

  return new Promise<RunResult>((resolve) => {
    const finish = (extra?: ConsoleLine) => {
      clearTimeout(timer);
      worker.terminate();
      URL.revokeObjectURL(url);
      if (extra) lines.push(extra);
      resolve({ lines, durationMs: Math.round(performance.now() - startedAt) });
    };

    const timer = setTimeout(
      () =>
        finish({
          level: "error",
          text: `Stopped after ${TIMEOUT_MS / 1000}s — check for an infinite loop.`,
        }),
      TIMEOUT_MS,
    );

    worker.onmessage = (event: MessageEvent<WorkerMessage>) => {
      if (event.data.type === "done") finish();
      else lines.push({ level: event.data.level, text: event.data.text });
    };
    worker.onerror = (event) => {
      event.preventDefault();
      finish({ level: "error", text: event.message });
    };
    worker.postMessage(code);
  });
}
