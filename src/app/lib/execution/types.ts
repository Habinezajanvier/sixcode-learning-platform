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

/**
 * Where the problem arose: building the program, running it, running too long, or
 * setting up the runner itself (a compiler or Python that didn't download), which
 * says nothing about the learner's code.
 */
export type ExecutionErrorKind = "compile" | "runtime" | "timeout" | "setup";

/** A place in the learner's files, 1-based. */
export interface SourceLocation {
  file: string;
  line: number;
  column?: number;
}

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
  | "stopped"
  /** The runner couldn't start; the code never ran. */
  | "unavailable";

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
  | {
      mode: "console";
      entry: string;
      /** JavaScript runs as is, or compiled first; Python runs on Pyodide. */
      runtime: "javascript" | "python";
      compile: boolean;
    }
  | { mode: "preview"; entry: string; html: string | null };
