import type { SourceLocation } from "./types";

const FRAME = /^\s*File "([^"]+)", line (\d+)/;

/**
 * The learner's file and line a Python traceback frame names, e.g.
 * `  File "main.py", line 3, in <module>`, or `null` for any other line.
 */
export function tracebackFrame(line: string): SourceLocation | null {
  const match = FRAME.exec(line);
  if (!match || match[1].startsWith("<")) return null;
  return { file: match[1], line: Number(match[2]) };
}
