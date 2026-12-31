import { describe, expect, it } from "vitest";
import { shortcutKeys } from "./keyboard";

describe("shortcutKeys", () => {
  it("spells modifiers for Apple devices", () => {
    expect(shortcutKeys(["Mod", "Shift", "Alt", "F"], true)).toEqual([
      "⌘",
      "⇧",
      "⌥",
      "F",
    ]);
    expect(shortcutKeys(["Ctrl", "M"], true)).toEqual(["⌃", "M"]);
  });

  it("uses Ctrl for Mod elsewhere", () => {
    expect(shortcutKeys(["Mod", "Enter"], false)).toEqual(["Ctrl", "Enter"]);
    expect(shortcutKeys(["Shift", "Alt", "F"], false)).toEqual([
      "Shift",
      "Alt",
      "F",
    ]);
  });
});
