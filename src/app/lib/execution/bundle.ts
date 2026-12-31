import type { BuildFailure, Loader, Message, Plugin } from "esbuild-wasm";
import { normalizePath } from "@/app/lib/workspaceFiles";
import type { ExecutionError, SourceFile } from "./types";

export type BundleOutput =
  | { ok: true; js: string; css: string }
  | { ok: false; errors: ExecutionError[] };

/** The esbuild API this needs, from esbuild-wasm in the browser or in Node. */
export interface Esbuild {
  build: typeof import("esbuild-wasm").build;
  transform: typeof import("esbuild-wasm").transform;
}

export interface BundleOptions {
  /**
   * Rewrites each of the learner's scripts once it is plain JavaScript; used to
   * guard loops in previews. React's own code is left as shipped.
   */
  transformScript?: (code: string) => string;
}

/** Specifiers the runner can provide; see `virtual:sandbox-vendor`. */
const VENDOR = new Set([
  "react",
  "react/jsx-runtime",
  "react/jsx-dev-runtime",
  "react-dom",
  "react-dom/client",
  "scheduler",
]);

const LOADERS: Record<string, Loader> = {
  ts: "ts",
  tsx: "tsx",
  js: "js",
  mjs: "js",
  cjs: "js",
  jsx: "jsx",
  json: "json",
  css: "css",
};
const SCRIPT_LOADERS = new Set<Loader>(["ts", "tsx", "js", "jsx"]);
const EXTENSIONS = ["", ".ts", ".tsx", ".js", ".jsx", ".mjs", ".json", ".css"];

const dirname = (path: string) => path.split("/").slice(0, -1).join("/");
const extension = (path: string) => path.split(".").pop()?.toLowerCase() ?? "";

function toError(message: Message): ExecutionError {
  const { location } = message;
  return {
    kind: "compile",
    message: message.text,
    ...(location && {
      file: location.file.replace(/^(workspace|vendor):/, ""),
      line: location.line,
      column: location.column + 1,
    }),
  };
}

/**
 * Bundles a workspace into one browser script (and its CSS), resolving imports
 * between the learner's files and React from the runner's own copy. Anything else,
 * such as npm packages, fails with a compile error that says so.
 */
export async function bundle(
  esbuild: Esbuild,
  files: SourceFile[],
  entry: string,
  loadVendor: () => Promise<Record<string, string>>,
  { transformScript }: BundleOptions = {},
): Promise<BundleOutput> {
  const sources = new Map(files.map((f) => [f.path, f.content]));
  // A promise, so the React modules esbuild loads in parallel share one load.
  let vendor: Promise<Record<string, string>> | undefined;

  const workspace: Plugin = {
    name: "workspace",
    setup(build) {
      build.onResolve({ filter: /.*/ }, ({ path, importer, kind }) => {
        if (kind === "entry-point") return { path, namespace: "workspace" };
        if (VENDOR.has(path)) return { path, namespace: "vendor" };
        if (!path.startsWith(".")) {
          return {
            errors: [
              {
                text: `"${path}" can't be imported here: the browser runner only has your own files and React.`,
              },
            ],
          };
        }
        const base = normalizePath(`${dirname(importer)}/${path}`);
        const found =
          base !== null &&
          [...EXTENSIONS, ...EXTENSIONS.slice(1).map((e) => `/index${e}`)]
            .map((suffix) => normalizePath(base + suffix))
            .find((candidate) => candidate !== null && sources.has(candidate));
        if (!found) {
          return { errors: [{ text: `There's no file "${path}" to import.` }] };
        }
        return { path: found, namespace: "workspace" };
      });

      build.onLoad(
        { filter: /.*/, namespace: "workspace" },
        async ({ path }) => {
          const contents = sources.get(path) ?? "";
          const loader = LOADERS[extension(path)] ?? "text";
          if (!transformScript || !SCRIPT_LOADERS.has(loader)) {
            return { contents, loader };
          }
          try {
            const { code } = await esbuild.transform(contents, {
              loader,
              jsx: "automatic",
              sourcefile: path,
            });
            return { contents: transformScript(code), loader: "js" };
          } catch {
            // Unchanged, so the build reports the error against the learner's file.
            return { contents, loader };
          }
        },
      );

      build.onLoad({ filter: /.*/, namespace: "vendor" }, async ({ path }) => {
        vendor ??= loadVendor();
        return { contents: (await vendor)[path], loader: "js" };
      });
    },
  };

  try {
    const result = await esbuild.build({
      entryPoints: [entry],
      bundle: true,
      write: false,
      outdir: "/out",
      format: "iife",
      platform: "browser",
      target: "es2020",
      jsx: "automatic",
      define: { "process.env.NODE_ENV": '"production"' },
      logLevel: "silent",
      plugins: [workspace],
    });
    const output = (suffix: string) =>
      result.outputFiles.find((f) => f.path.endsWith(suffix))?.text ?? "";
    return { ok: true, js: output(".js"), css: output(".css") };
  } catch (error) {
    const failure = error as Partial<BuildFailure>;
    if (Array.isArray(failure.errors)) {
      return { ok: false, errors: failure.errors.map(toError) };
    }
    throw error;
  }
}
