/// <reference lib="webworker" />
import * as esbuild from "esbuild-wasm/esm/browser.js";
import wasmURL from "esbuild-wasm/esbuild.wasm?url";
import { bundle, type BundleOutput } from "./bundle";
import type { CompilerRequest } from "./compiler";

let ready: Promise<void> | undefined;
// acorn loads on its own, so guarding plain scripts never downloads esbuild.
const loadGuard = () => import("./loopGuard").then((m) => m.guardLoops);

const loadFailure: BundleOutput = {
  ok: false,
  errors: [
    {
      kind: "setup",
      message:
        "The compiler didn't load. Check your connection, then run again.",
    },
  ],
};

async function compile(
  data: Extract<CompilerRequest, { kind: "bundle" }>,
): Promise<BundleOutput> {
  try {
    ready ??= esbuild.initialize({ wasmURL, worker: false });
    await ready;
  } catch {
    ready = undefined;
    return loadFailure;
  }
  try {
    return await bundle(
      esbuild,
      data.files,
      data.entry,
      () => import("virtual:sandbox-vendor").then((m) => m.default),
      { transformScript: data.guardLoops ? await loadGuard() : undefined },
    );
  } catch (error) {
    return { ok: false, errors: [{ kind: "compile", message: String(error) }] };
  }
}

self.onmessage = async ({ data }: MessageEvent<CompilerRequest>) => {
  if (data.kind === "guard") {
    const guard = await loadGuard();
    self.postMessage({ id: data.id, output: data.scripts.map(guard) });
    return;
  }
  self.postMessage({ id: data.id, output: await compile(data) });
};
