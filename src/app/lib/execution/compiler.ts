import type { BundleOutput } from "./bundle";
import type { SourceFile } from "./types";

export interface CompileRequest {
  id: number;
  files: SourceFile[];
  entry: string;
}

let worker: Worker | undefined;
let nextId = 0;
const pending = new Map<number, (output: BundleOutput) => void>();

const failAll = (message: string) => {
  for (const resolve of pending.values()) {
    resolve({ ok: false, errors: [{ kind: "compile", message }] });
  }
  pending.clear();
};

// One worker for the page: esbuild loads its 3.8 MB compiler once, on first use.
function compilerWorker() {
  if (worker) return worker;
  worker = new Worker(new URL("./compiler.worker.ts", import.meta.url), {
    type: "module",
  });
  worker.onmessage = ({
    data,
  }: MessageEvent<{ id: number; output: BundleOutput }>) => {
    pending.get(data.id)?.(data.output);
    pending.delete(data.id);
  };
  worker.onerror = (event) => {
    event.preventDefault();
    worker?.terminate();
    worker = undefined;
    failAll("The compiler stopped unexpectedly. Run again to retry.");
  };
  return worker;
}

/**
 * Bundles a workspace off the main thread with esbuild, so the page stays
 * responsive; resolves with the script and CSS, or the compile errors.
 */
export function compile(
  files: SourceFile[],
  entry: string,
): Promise<BundleOutput> {
  const id = nextId++;
  return new Promise((resolve) => {
    pending.set(id, resolve);
    compilerWorker().postMessage({ id, files, entry } satisfies CompileRequest);
  });
}
