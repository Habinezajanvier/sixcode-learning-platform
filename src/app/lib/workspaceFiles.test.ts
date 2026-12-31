import { describe, expect, it } from "vitest";
import { exerciseFile } from "@/test/exercise";
import {
  fileLockReason,
  filePathProblem,
  fileTree,
  normalizePath,
} from "./workspaceFiles";

describe("normalizePath", () => {
  it("canonicalises a relative path", () => {
    expect(normalizePath(" ./src//lib/../app.js ")).toBe("src/app.js");
  });

  it("refuses a path that leaves the project", () => {
    expect(normalizePath("../secrets.txt")).toBeNull();
    expect(normalizePath("src/../../x.js")).toBeNull();
  });
});

describe("filePathProblem", () => {
  const existing = ["main.py", "src/util.py"];

  it("accepts a new path inside the project", () => {
    expect(filePathProblem("src/helpers.py", existing)).toBeNull();
  });

  it.each([
    ["", "Enter a file name."],
    ["   ", "Enter a file name."],
    ["src\\a.py", "Use / to separate folders."],
    ["/etc/passwd", "Use a path inside the project, without a leading /."],
    ["src/", "End the path with a file name."],
    ["../a.py", "Use a path inside the project."],
    ["./main.py", "A file with this path already exists."],
    ["src//util.py", "A file with this path already exists."],
    ["a".repeat(501), "Keep the path under 500 characters."],
  ])("rejects %j", (path, problem) => {
    expect(filePathProblem(path, existing)).toBe(problem);
  });
});

describe("fileLockReason", () => {
  it("protects the entry point, required and read-only files", () => {
    expect(fileLockReason(exerciseFile("a", { isEntryPoint: true }))).toMatch(
      /starts from/,
    );
    expect(fileLockReason(exerciseFile("a", { isRequired: true }))).toMatch(
      /required/,
    );
    expect(fileLockReason(exerciseFile("a", { isReadOnly: true }))).toMatch(
      /read-only/,
    );
    expect(fileLockReason(exerciseFile("a"))).toBeNull();
  });
});

describe("fileTree", () => {
  it("nests files in folders, folders first, by name", () => {
    const tree = fileTree(
      ["main.js", "src/b.js", "src/lib/c.js", "src/a.js", "README.md"].map(
        (path) => exerciseFile(path),
      ),
    );

    const names = (nodes: typeof tree): unknown[] =>
      nodes.map((node) =>
        node.kind === "folder" ? [node.name, names(node.children)] : node.name,
      );
    expect(names(tree)).toEqual([
      ["src", [["lib", ["c.js"]], "a.js", "b.js"]],
      "main.js",
      "README.md",
    ]);
  });
});
