// Node, not jsdom: Ruff's runtime rejects WebAssembly memory from jsdom's separate globals.
// @vitest-environment node
import { describe, expect, it, vi } from "vitest";
import { formatPython, FormatFailureError } from "./pythonFormatter";

// The browser build fetches its .wasm; the Node build of the same formatter reads it from disk.
vi.mock("@wasm-fmt/ruff_fmt/vite", async () => {
  const { format } = await import("@wasm-fmt/ruff_fmt/node");
  return { default: async () => {}, format };
});

const SPACES = { tabSize: 4, insertSpaces: true };

describe("formatPython", () => {
  it("formats Python the way Black would", async () => {
    await expect(
      formatPython(
        "x = {  'a':37,'b':42}\ndef f  (a):\n  return a*2\n",
        "main.py",
        SPACES,
      ),
    ).resolves.toBe(
      'x = {"a": 37, "b": 42}\n\n\ndef f(a):\n    return a * 2\n',
    );
  });

  it("follows the editor's indentation", async () => {
    await expect(
      formatPython("if x:\n        y()\n", "main.py", {
        tabSize: 2,
        insertSpaces: true,
      }),
    ).resolves.toBe("if x:\n  y()\n");
  });

  it("reports code that doesn't parse as a syntax failure", async () => {
    const result = formatPython("def f(:\n", "main.py", SPACES);
    await expect(result).rejects.toBeInstanceOf(FormatFailureError);
    await expect(result).rejects.toMatchObject({ reason: "syntax" });
  });
});
