import stdlibUrl from "pyodide/python_stdlib.zip?url";
import wasmUrl from "pyodide/pyodide.asm.wasm?url";

/** Everything Pyodide needs, handed to the sandbox as data (see `pythonSandbox`). */
export interface PythonRuntime {
  loader: string;
  asm: string;
  lock: string;
  wasm: ArrayBuffer;
  stdlib: ArrayBuffer;
}

let runtime: Promise<PythonRuntime> | undefined;

async function download(url: string) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url}: ${response.status}`);
  return response.arrayBuffer();
}

/**
 * Downloads Pyodide (about 13 MB, Python 3.14) on first use and keeps it for the
 * page's lifetime; a failed download is retried on the next call. It loads from
 * the app's own origin, never a CDN.
 */
export function loadPythonRuntime(): Promise<PythonRuntime> {
  runtime ??= Promise.all([
    import("pyodide/pyodide.mjs?raw"),
    import("pyodide/pyodide.asm.mjs?raw"),
    import("pyodide/pyodide-lock.json?raw"),
    download(wasmUrl),
    download(stdlibUrl),
  ]).then(([loader, asm, lock, wasm, stdlib]) => ({
    loader: loader.default,
    asm: asm.default,
    lock: lock.default,
    wasm,
    stdlib,
  }));
  runtime.catch(() => {
    runtime = undefined;
  });
  return runtime;
}
