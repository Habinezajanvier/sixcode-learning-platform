export type ConsoleLevel = "log" | "info" | "warn" | "error";

export interface ConsoleLine {
  level: ConsoleLevel;
  text: string;
}

/** A file of the program to run. */
export interface SourceFile {
  path: string;
  content: string;
}

/** Where the problem arose: building the program, running it, or running too long. */
export type ExecutionErrorKind = "compile" | "runtime" | "timeout";

export interface ExecutionError {
  kind: ExecutionErrorKind;
  message: string;
  /** Workspace path, when the compiler could point at one. */
  file?: string;
  line?: number;
  column?: number;
}

export type RunStatus =
  | "succeeded"
  | "compile-error"
  | "runtime-error"
  | "timed-out"
  /** Ended by the learner, or by a new run. */
  | "stopped";

export interface RunResult {
  status: RunStatus;
  lines: ConsoleLine[];
  errors: ExecutionError[];
  durationMs: number;
}

/**
 * How a workspace runs: `console` programs print and finish; `preview` programs
 * render a page and keep running while the learner uses it.
 */
export type ExecutionPlan =
  | { mode: "console"; entry: string; compile: boolean }
  | { mode: "preview"; entry: string; html: string | null };
