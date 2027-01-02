import { describe, expect, it } from "vitest";
import { highlightLine } from "./highlight";

const kinds = (line: string) =>
  highlightLine(line)
    .filter((token) => token.kind !== "plain" && token.text)
    .map((token) => `${token.kind}:${token.text}`);

describe("highlightLine", () => {
  it("colours code inside a template as code", () => {
    expect(kinds('  return `Hi, ${name || "you"}!`;')).toEqual([
      "keyword:return",
      "string:`Hi, ",
      'string:"you"',
      "string:!`",
    ]);
  });

  it("leaves keywords inside comments and longer words alone", () => {
    expect(kinds("returned; // return it")).toEqual(["comment:// return it"]);
  });

  it.each(["", "}", 'import { a } from "./a.js";', "x(`${b}`) // c"])(
    "keeps every character of %j",
    (line) => {
      expect(
        highlightLine(line)
          .map((t) => t.text)
          .join(""),
      ).toBe(line);
    },
  );
});
