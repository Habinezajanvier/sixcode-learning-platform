import type { ConsoleLevel } from "./types";

/** What a sandbox may report. Nothing else it sends is acted on. */
export type SandboxMessage =
  | { type: "line"; level: ConsoleLevel; text: string }
  | { type: "error"; message: string }
  /** A console program finished. */
  | { type: "done" }
  /** A preview page finished loading; it keeps running after this. */
  | { type: "loaded" }
  /** Python finished loading and the learner's code starts now. */
  | { type: "started" }
  /** The runtime couldn't start, through no fault of the learner's code. */
  | { type: "unavailable"; message: string };

const LEVELS = new Set<string>(["log", "info", "warn", "error"]);
const MAX_TEXT = 10_000;

const clip = (text: string) =>
  text.length > MAX_TEXT ? `${text.slice(0, MAX_TEXT)}… (cut)` : text;

/**
 * A message from a sandbox, checked: the learner's code shares the sandbox, so any
 * shape may arrive. Returns `null` for anything that isn't a known message.
 */
export function parseSandboxMessage(data: unknown): SandboxMessage | null {
  if (!data || typeof data !== "object") return null;
  const message = data as Record<string, unknown>;
  switch (message.type) {
    case "line":
      return typeof message.level === "string" &&
        LEVELS.has(message.level) &&
        typeof message.text === "string"
        ? {
            type: "line",
            level: message.level as ConsoleLevel,
            text: clip(message.text),
          }
        : null;
    case "error":
    case "unavailable":
      return typeof message.message === "string"
        ? { type: message.type, message: clip(message.message) }
        : null;
    case "done":
    case "loaded":
    case "started":
      return { type: message.type };
    default:
      return null;
  }
}
