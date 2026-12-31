import { describe, expect, it } from "vitest";
import { exerciseFile } from "@/test/exercise";
import { applySaved, parseDrafts } from "./drafts";
import {
  isWorkspaceDirty,
  withFileAdded,
  withFileDeleted,
  withFileRenamed,
  workspaceFiles,
} from "./workspaceState";
import { isLearnerFile } from "./workspaceFiles";

const starters = [
  exerciseFile("main.js", { isEntryPoint: true }),
  exerciseFile("util.js"),
];
const start = applySaved(starters, { files: {}, deleted: [] });
const paths = (state: typeof start) =>
  workspaceFiles(state, starters, { id: "e" }, null).map((f) => f.filePath);

describe("workspace file changes", () => {
  it("starts as the starter files, unchanged", () => {
    expect(paths(start)).toEqual(["main.js", "util.js"]);
    expect(
      isWorkspaceDirty(
        start,
        workspaceFiles(start, starters, { id: "e" }, null),
      ),
    ).toBe(false);
  });

  it("adds an empty learner file at the canonical path", () => {
    const next = withFileAdded(start, "./src//helpers.js");
    const files = workspaceFiles(next, starters, { id: "e" }, null);

    expect(next.drafts["src/helpers.js"]).toBe("");
    expect(
      isLearnerFile(files.find((f) => f.filePath === "src/helpers.js")!),
    ).toBe(true);
    expect(isWorkspaceDirty(next, files)).toBe(true);
  });

  it("renames a starter file, remembering it as deleted and keeping its code", () => {
    const edited = {
      ...start,
      drafts: { ...start.drafts, "util.js": "edited" },
    };
    const next = withFileRenamed(edited, starters, "util.js", "lib/util.js");

    expect(paths(next)).toEqual(["lib/util.js", "main.js"]);
    expect(next.drafts["lib/util.js"]).toBe("edited");
    expect(next.deleted).toEqual(["util.js"]);
  });

  it("deletes a learner file without recording a deleted starter", () => {
    const next = withFileDeleted(
      withFileAdded(start, "a.js"),
      starters,
      "a.js",
    );

    expect(paths(next)).toEqual(["main.js", "util.js"]);
    expect(next.deleted).toEqual([]);
  });

  it("lets a new file reuse a deleted starter file's path, as the learner's own", () => {
    const next = withFileAdded(
      withFileDeleted(start, starters, "util.js"),
      "util.js",
    );
    const util = workspaceFiles(next, starters, { id: "e" }, null).find(
      (f) => f.filePath === "util.js",
    )!;

    expect(isLearnerFile(util)).toBe(true);
    expect(next.drafts["util.js"]).toBe("");
  });
});

describe("saved workspaces", () => {
  it("reads the earlier format, a bare map of path to source", () => {
    expect(parseDrafts(JSON.stringify({ "main.js": "x" }))).toEqual({
      files: { "main.js": "x" },
      deleted: [],
    });
  });

  it("reads deleted starter files and drops anything malformed", () => {
    expect(
      parseDrafts(
        JSON.stringify({ files: { "main.js": "x" }, deleted: ["util.js", 4] }),
      ),
    ).toEqual({ files: { "main.js": "x" }, deleted: ["util.js"] });
    expect(parseDrafts(JSON.stringify({ files: { "main.js": 1 } }))).toBeNull();
    expect(parseDrafts("[1]")).toBeNull();
  });

  it("keeps a deleted starter file gone on the next visit", () => {
    const state = applySaved(starters, { files: {}, deleted: ["util.js"] });
    expect(paths(state)).toEqual(["main.js"]);
  });
});
