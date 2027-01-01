import { describe, expect, it } from "vitest";
import { publicationActions, publicationStatus } from "./content";
import { canManageContent } from "./permissions";

describe("publicationActions", () => {
  it("offers the moves out of each status", () => {
    expect(publicationActions("draft").map((a) => a.label)).toEqual([
      "Publish",
    ]);
    expect(publicationActions("published").map((a) => a.to)).toEqual([
      "draft",
      "archived",
    ]);
    expect(publicationActions("archived").map((a) => a.label)).toEqual([
      "Restore as draft",
      "Publish",
    ]);
  });

  it("names each status in words", () => {
    expect(publicationStatus("archived")).toEqual({
      tone: "warning",
      label: "Archived",
    });
  });
});

describe("canManageContent", () => {
  it("opens content management to holders of the academy permission", () => {
    expect(canManageContent({ permissions: ["academy"] })).toBe(true);
    expect(canManageContent({ permissions: [] })).toBe(false);
    expect(canManageContent(null)).toBe(false);
  });
});
