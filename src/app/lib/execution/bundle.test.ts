// Node, not jsdom: esbuild-wasm's Node build checks for Node's own globals.
// @vitest-environment node
import * as esbuild from "esbuild-wasm";
import vendor from "virtual:sandbox-vendor";
import { describe, expect, it, vi } from "vitest";
import { bundle } from "./bundle";
import { guardLoops, LOOP_GUARD } from "./loopGuard";
import type { SourceFile } from "./types";

const loadVendor = vi.fn(async () => vendor);
const run = (files: SourceFile[], entry = files[0].path) =>
  bundle(esbuild, files, entry, loadVendor);

describe("bundle", () => {
  it("compiles TypeScript and resolves imports between the learner's files", async () => {
    const output = await run([
      {
        path: "src/main.ts",
        content:
          'import { greet } from "./lib/greet";\nconst name: string = "Ada";\nconsole.log(greet(name));',
      },
      {
        path: "src/lib/greet.ts",
        content: "export const greet = (n: string) => `Hello, ${n}!`;",
      },
    ]);

    expect(output.ok).toBe(true);
    const log = vi.spyOn(console, "log").mockImplementation(() => {});
    new Function(output.ok ? output.js : "")();
    expect(log).toHaveBeenCalledWith("Hello, Ada!");
    expect(loadVendor).not.toHaveBeenCalled();
  });

  it("points a syntax error at its file, line and column", async () => {
    const output = await run([
      { path: "main.ts", content: "const a = 1;\nconst b = ;\n" },
    ]);

    expect(output).toEqual({
      ok: false,
      errors: [
        expect.objectContaining({
          kind: "compile",
          file: "main.ts",
          line: 2,
          column: 11,
        }),
      ],
    });
  });

  it("explains that packages and missing files can't be imported", async () => {
    const output = await run([
      {
        path: "main.js",
        content: 'import _ from "lodash";\nimport x from "./missing";',
      },
    ]);

    expect(output.ok).toBe(false);
    const messages = output.ok ? [] : output.errors.map((e) => e.message);
    expect(messages).toEqual(
      expect.arrayContaining([
        expect.stringContaining('"lodash" can\'t be imported here'),
        'There\'s no file "./missing" to import.',
      ]),
    );
  });

  it("collects imported CSS separately", async () => {
    const output = await run([
      { path: "main.js", content: 'import "./style.css";' },
      { path: "style.css", content: "body { color: red; }" },
    ]);

    expect(output.ok && output.css).toMatch(/body\s*{\s*color: red;\s*}/);
  });

  it("bundles React from the runner's own copy", async () => {
    const output = await run([
      {
        path: "App.tsx",
        content:
          'import { createRoot } from "react-dom/client";\nconst App = () => <h1>Hi</h1>;\ncreateRoot(document.body).render(<App />);',
      },
    ]);

    expect(output.ok).toBe(true);
    expect(loadVendor).toHaveBeenCalledOnce();
    expect(output.ok && output.js.length).toBeGreaterThan(100_000);
  });

  it("guards the learner's loops, not React's, when asked", async () => {
    const transformScript = vi.fn(guardLoops);
    const output = await bundle(
      esbuild,
      [
        {
          path: "main.tsx",
          content:
            'import { createRoot } from "react-dom/client";\nconst n: number = 1;\nwhile (n) {}\ncreateRoot(document.body).render(<p />);',
        },
      ],
      "main.tsx",
      loadVendor,
      { transformScript },
    );

    expect(transformScript).toHaveBeenCalledTimes(1);
    expect(output.ok && output.js.split(LOOP_GUARD).length - 1).toBe(1);
  });

  it("still points errors at the learner's file while guarding", async () => {
    const output = await bundle(
      esbuild,
      [{ path: "main.ts", content: "const a = ;" }],
      "main.ts",
      loadVendor,
      { transformScript: guardLoops },
    );

    expect(output).toMatchObject({
      ok: false,
      errors: [{ file: "main.ts", line: 1 }],
    });
  });
});
