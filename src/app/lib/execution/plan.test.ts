import { describe, expect, it } from "vitest";
import { executionPlan, needsCompiler } from "./plan";

const f = (path: string, content = "") => ({ path, content });

describe("executionPlan", () => {
  it("runs plain single-file JavaScript in the console without compiling", () => {
    expect(
      executionPlan([f("index.js", "console.log(1)")], "index.js"),
    ).toEqual({
      mode: "console",
      entry: "index.js",
      runtime: "javascript",
      compile: false,
    });
  });

  it("compiles TypeScript and scripts that import each other", () => {
    expect(executionPlan([f("main.ts")], "main.ts")).toMatchObject({
      mode: "console",
      compile: true,
    });
    expect(
      executionPlan(
        [f("main.js", 'import { add } from "./add.js";'), f("add.js")],
        "main.js",
      ),
    ).toMatchObject({ mode: "console", compile: true });
  });

  it("previews an HTML page, preferring index.html", () => {
    const files = [f("about.html"), f("index.html"), f("app.js")];
    expect(executionPlan(files, "app.js")).toEqual({
      mode: "preview",
      entry: "app.js",
      html: "index.html",
    });
  });

  it("previews React code with a generated page", () => {
    expect(
      executionPlan(
        [f("main.js", 'import { createRoot } from "react-dom/client";')],
        "main.js",
      ),
    ).toEqual({ mode: "preview", entry: "main.js", html: null });
    expect(executionPlan([f("App.tsx")], "App.tsx")).toMatchObject({
      mode: "preview",
      html: null,
    });
  });

  it("runs Python on Pyodide in the console", () => {
    expect(executionPlan([f("main.py"), f("util.py")], "main.py")).toEqual({
      mode: "console",
      entry: "main.py",
      runtime: "python",
      compile: false,
    });
  });

  it("has no plan for files the browser can't run, or no entry", () => {
    expect(executionPlan([f("notes.md")], "notes.md")).toBeNull();
    expect(executionPlan([f("main.js")], undefined)).toBeNull();
    expect(executionPlan([f("main.js")], "missing.js")).toBeNull();
  });
});

describe("needsCompiler", () => {
  it("leaves lone plain scripts as written", () => {
    const file = f("a.js", "export const a = 1;");
    expect(needsCompiler(file, [file])).toBe(false);
  });

  it("compiles JSX and TypeScript files", () => {
    expect(needsCompiler(f("a.jsx"), [])).toBe(true);
    expect(needsCompiler(f("a.ts"), [])).toBe(true);
  });
});
