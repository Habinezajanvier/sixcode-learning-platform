import { describe, expect, it } from "vitest";
import { formatMarkdown, type MarkdownFormat } from "./markdownEditing";

/** Formats the part of `marked` between its two `|` and marks the new selection. */
function format(marked: string, kind: MarkdownFormat) {
  const start = marked.indexOf("|");
  const end = marked.lastIndexOf("|") - 1;
  const text = marked.replaceAll("|", "");
  const edit = formatMarkdown(text, start, end, kind);
  const next = text.slice(0, edit.from) + edit.insert + text.slice(edit.to);
  return `${next.slice(0, edit.start)}|${next.slice(edit.start, edit.end)}|${next.slice(edit.end)}`;
}

describe("formatMarkdown", () => {
  it("wraps the selection and unwraps it again", () => {
    expect(format("a |word| b", "bold")).toBe("a **|word|** b");
    expect(format("a **|word|** b", "bold")).toBe("a |word| b");
    expect(format("a |**word**| b", "bold")).toBe("a |word| b");
    expect(format("a |word| b", "italic")).toBe("a _|word|_ b");
  });

  it("keeps the marks against the words", () => {
    expect(format("a| word |b", "bold")).toBe("a **|word|** b");
  });

  it("puts the caret between the marks when nothing is selected", () => {
    expect(format("a ||", "bold")).toBe("a **||**");
    expect(format("||", "code")).toBe("`||`");
  });

  it("fences code that spans lines", () => {
    expect(format("run |a\nb| now", "code")).toBe(
      "run \n```\n|a\nb|\n```\n now",
    );
  });

  it("selects what a link still needs", () => {
    expect(format("see |docs|", "link")).toBe("see [docs](|url|)");
    expect(format("||", "link")).toBe("[||](url)");
  });

  it("prefixes every line the selection touches, and takes it off again", () => {
    expect(format("on|e\n\ntw|o", "ordered")).toBe("|1. one\n\n2. two|");
    expect(format("|1. one\n2. two|", "ordered")).toBe("|one\ntwo|");
    expect(format("|one\ntwo|", "quote")).toBe("|> one\n> two|");
    expect(format("||", "bullets")).toBe("- ||");
  });

  it("swaps one list or heading level for another", () => {
    expect(format("|- one\n- two|", "ordered")).toBe("|1. one\n2. two|");
    expect(format("|- [ ] one|", "bullets")).toBe("|- one|");
    expect(format("|- one|", "tasks")).toBe("|- [ ] one|");
    expect(format("|# Title|", "heading")).toBe("|Title|");
  });
});
