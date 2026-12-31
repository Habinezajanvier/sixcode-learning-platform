import { parse, type Node, type Options } from "acorn";

/** The function a guarded loop calls on every pass; the preview sandbox defines it. */
export const LOOP_GUARD = "__sixcodeLoopGuard";

const LOOPS = new Set([
  "ForStatement",
  "ForInStatement",
  "ForOfStatement",
  "WhileStatement",
  "DoWhileStatement",
]);

type Loop = Node & { body: Node };

const OPTIONS: Options = {
  ecmaVersion: "latest",
  allowHashBang: true,
  allowAwaitOutsideFunction: true,
};

function parseAny(code: string) {
  for (const sourceType of ["script", "module"] as const) {
    try {
      return parse(code, { ...OPTIONS, sourceType });
    } catch {
      // Try the next source type; code neither accepts runs as written.
    }
  }
  return null;
}

function collectLoops(node: unknown, loops: Loop[]) {
  if (!node || typeof node !== "object") return;
  if (Array.isArray(node)) {
    for (const child of node) collectLoops(child, loops);
    return;
  }
  const value = node as Record<string, unknown>;
  if (typeof value.type !== "string") return;
  if (LOOPS.has(value.type)) loops.push(value as unknown as Loop);
  for (const key in value) {
    if (key !== "loc") collectLoops(value[key], loops);
  }
}

/**
 * Makes every loop in a script check in with the sandbox on each pass, so a loop
 * that never ends can be broken out of instead of freezing the page it shares a
 * thread with. Code that doesn't parse is returned unchanged; the browser then
 * reports the syntax error itself.
 */
export function guardLoops(code: string): string {
  const program = parseAny(code);
  if (!program) return code;
  const loops: Loop[] = [];
  collectLoops(program, loops);
  if (!loops.length) return code;

  const check = `if (${LOOP_GUARD}()) break;`;
  const edits: { at: number; text: string }[] = [];
  for (const { body } of loops) {
    if (body.type === "BlockStatement") {
      edits.push({ at: body.start + 1, text: check });
    } else {
      edits.push({ at: body.start, text: `{${check}` });
      edits.push({ at: body.end, text: "}" });
    }
  }
  // Applied from the end, so earlier positions stay valid.
  edits.sort((a, b) => b.at - a.at);
  let guarded = code;
  for (const { at, text } of edits) {
    guarded = guarded.slice(0, at) + text + guarded.slice(at);
  }
  return guarded;
}
