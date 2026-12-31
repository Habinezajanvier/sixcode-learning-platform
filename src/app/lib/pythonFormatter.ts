/** Why formatting did nothing: the formatter didn't download, or the code doesn't parse. */
export type FormatFailure = "load" | "syntax";

export class FormatFailureError extends Error {
  constructor(readonly reason: FormatFailure) {
    super(`Formatting failed: ${reason}`);
  }
}

type Ruff = typeof import("@wasm-fmt/ruff_fmt/vite");
let loading: Promise<Ruff> | undefined;

// About 1 MB compressed, so it loads the first time someone formats Python, once per page.
function loadRuff() {
  loading ??= import("@wasm-fmt/ruff_fmt/vite")
    .then(async (ruff) => {
      await ruff.default();
      return ruff;
    })
    .catch((error: unknown) => {
      loading = undefined;
      throw error;
    });
  return loading;
}

/**
 * Formats Python source with Ruff (Black-compatible output), keeping the editor's
 * indentation. Throws `FormatFailureError` when it can't.
 */
export async function formatPython(
  source: string,
  path: string,
  { tabSize, insertSpaces }: { tabSize: number; insertSpaces: boolean },
): Promise<string> {
  const ruff = await loadRuff().catch(() => {
    throw new FormatFailureError("load");
  });
  try {
    return ruff.format(source, path, {
      indent_style: insertSpaces ? "space" : "tab",
      indent_width: tabSize,
      line_width: 88,
    });
  } catch {
    throw new FormatFailureError("syntax");
  }
}
