import { describe, expect, it } from "vitest";
import { fullHex } from "./color";

describe("fullHex", () => {
  it.each([
    ["#111", "#111111"],
    ["#08F", "#0088FF"],
    ["#0008", "#00000088"],
    ["#a2d5c6", "#a2d5c6"],
    ["", ""],
  ])("writes %s as %s", (color, expected) => {
    expect(fullHex(color)).toBe(expected);
  });
});
