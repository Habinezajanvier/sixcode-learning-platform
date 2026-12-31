/// <reference lib="webworker" />
import * as esbuild from "esbuild-wasm/esm/browser.js";
import wasmURL from "esbuild-wasm/esbuild.wasm?url";
import { bundle, type BundleOutput } from "./bundle";
import type { CompileRequest } from "./compiler";

let ready: Promise<void> | undefined;

self.onmessage = async ({ data }: MessageEvent<CompileRequest>) => {
  let output: BundleOutput;
  try {
    ready ??= esbuild.initialize({ wasmURL, worker: false });
    await ready;
  } catch {
    ready = undefined;
    output = {
      ok: false,
      errors: [
        {
          kind: "compile",
          message:
            "The compiler didn't load. Check your connection, then run again.",
        },
      ],
    };
    self.postMessage({ id: data.id, output });
    return;
  }

  try {
    output = await bundle(esbuild, data.files, data.entry, () =>
      import("virtual:sandbox-vendor").then((m) => m.default),
    );
  } catch (error) {
    output = {
      ok: false,
      errors: [{ kind: "compile", message: String(error) }],
    };
  }
  self.postMessage({ id: data.id, output });
};
