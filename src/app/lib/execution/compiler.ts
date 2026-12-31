import type { BundleOutput } from "./bundle";
import type { SourceFile } from "./types";

export type CompilerRequest =
  | {
      kind: "bundle";
      id: number;
      files: SourceFile[];
      entry: string;
      guardLoops: boolean;
    }
  | { kind: "guard"; id: number; scripts: string[] };

type Request =
  | Omit<Extract<CompilerRequest, { kind: "bundle" }>, "id">
  | Omit<Extract<CompilerRequest, { kind: "guard" }>, "id">;

let worker: Worker | undefined;
let nextId = 0;
const pending = new Map<
  number,
  { resolve: (output: never) => void; fail: (message: string) => void }
>();

// One worker for the page: esbuild loads its 3.8 MB compiler once, on first use.
function compilerWorker() {
  if (worker) return worker;
  worker = new Worker(new URL("./compiler.worker.ts", import.meta.url), {
    type: "module",
  });
  worker.onmessage = ({
    data,
  }: MessageEvent<{ id: number; output: never }>) => {
    pending.get(data.id)?.resolve(data.output);
    pending.delete(data.id);
  };
  worker.onerror = (event) => {
    event.preventDefault();
    worker?.terminate();
    worker = undefined;
    for (const { fail } of pending.values()) {
      fail("The compiler stopped unexpectedly. Run again to retry.");
    }
    pending.clear();
  };
  return worker;
}

function send<T>(request: Request, fail: (message: string) => T) {
  const id = nextId++;
  return new Promise<T>((resolve) => {
    pending.set(id, {
      resolve: resolve as (output: never) => void,
      fail: (message) => resolve(fail(message)),
    });
    compilerWorker().postMessage({ ...request, id } satisfies CompilerRequest);
  });
}

/**
 * Bundles a workspace off the main thread with esbuild, so the page stays
 * responsive; resolves with the script and CSS, or the compile errors. With
 * `guardLoops`, the learner's loops are guarded (see `loopGuard`).
 */
export function compile(
  files: SourceFile[],
  entry: string,
  { guardLoops = false } = {},
): Promise<BundleOutput> {
  return send({ kind: "bundle", files, entry, guardLoops }, (message) => ({
    ok: false,
    errors: [{ kind: "setup", message }],
  }));
}

/**
 * Guards the loops of scripts that run as written, off the main thread. If the
 * worker fails they come back unguarded, as the page would have run them anyway.
 */
export function guardScripts(scripts: string[]): Promise<string[]> {
  if (!scripts.length) return Promise.resolve([]);
  return send({ kind: "guard", scripts }, () => scripts);
}
