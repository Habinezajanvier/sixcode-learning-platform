import { describe, expect, it } from "vitest";
import { compareOutputs, splitLines, visibleWhitespace } from "./outputDiff";

describe("output comparison", () => {
  it("keeps whether each line ends with a line break", () => {
    expect(splitLines("a\nb\n")).toEqual([
      { text: "a", lineBreak: true },
      { text: "b", lineBreak: true },
    ]);
    expect(splitLines("a")).toEqual([{ text: "a", lineBreak: false }]);
    expect(splitLines("")).toEqual([]);
  });

  it("marks the lines that differ, on both sides", () => {
    const result = compareOutputs("1\n2\n3\n", "1\n5\n3\n");
    expect(result.differs).toBe(true);
    expect(result.expected.map((l) => l.differs)).toEqual([false, true, false]);
    expect(result.actual.map((l) => l.differs)).toEqual([false, true, false]);
  });

  it("catches differences that can't be seen", () => {
    expect(compareOutputs("6\n", "6").expected[0].differs).toBe(true);
    expect(compareOutputs("6", "6 ").actual[0].differs).toBe(true);
    expect(compareOutputs("a\nb", "a").expected[1].differs).toBe(true);
    expect(compareOutputs("same\n", "same\n").differs).toBe(false);
  });

  it("draws spaces, tabs and carriage returns as symbols", () => {
    expect(visibleWhitespace("a  b\t\r")).toEqual([
      { text: "a", whitespace: false },
      { text: "··", whitespace: true },
      { text: "b", whitespace: false },
      { text: "→␍", whitespace: true },
    ]);
  });
});
