import { describe, expect, it } from "vitest";
import {
  extractHeadings,
  lessonDocument,
  markdownToText,
  slugify,
  stripLeadingTitle,
} from "./markdown";

describe("slugify", () => {
  it("makes URL fragments from heading text", () => {
    expect(slugify("The box model")).toBe("the-box-model");
    expect(slugify("`let`, `const` & types!")).toBe("let-const-types");
    expect(slugify("Données de base")).toBe("données-de-base");
    expect(slugify("???")).toBe("section");
  });
});

describe("extractHeadings", () => {
  it("lists headings in order, skipping code blocks and numbering repeats", () => {
    const markdown = [
      "## Setup",
      "Text",
      "```sh",
      "# not a heading",
      "```",
      "### Install *it*",
      "## Setup",
    ].join("\n");

    expect(extractHeadings(markdown)).toEqual([
      { id: "setup", text: "Setup", level: 2, line: 1 },
      { id: "install-it", text: "Install it", level: 3, line: 6 },
      { id: "setup-2", text: "Setup", level: 2, line: 7 },
    ]);
  });
});

describe("stripLeadingTitle", () => {
  it("drops a first heading that repeats the lesson title", () => {
    expect(stripLeadingTitle("# What is HTML?\n\nBody", "What is HTML?")).toBe(
      "Body",
    );
  });

  it("keeps a first heading that says something else", () => {
    const markdown = "# Overview\n\nBody";
    expect(stripLeadingTitle(markdown, "What is HTML?")).toBe(markdown);
  });
});

describe("lessonDocument", () => {
  it("prepares a Markdown lesson without its repeated title", () => {
    const document = lessonDocument({
      title: "Lists",
      contentType: "markdown",
      content: "# Lists\n\n## Arrays\n\n## Loops",
      payload: null,
    } as ILesson);

    expect(document.media).toBeUndefined();
    expect(document.headings.map((h) => h.id)).toEqual(["arrays", "loops"]);
  });

  it("reads a video lesson's payload and keeps its content as notes", () => {
    const document = lessonDocument({
      title: "Intro",
      contentType: "video",
      content: "## While you watch",
      payload: { source: { kind: "file", fileId: "f1" } },
    } as ILesson);

    expect(document.media).toEqual({
      kind: "video",
      video: { source: { kind: "file", fileId: "f1" } },
    });
    expect(document.body).toBe("## While you watch");
  });
});

describe("markdownToText", () => {
  it("drops the marks and keeps the words", () => {
    expect(
      markdownToText(
        "## Weekly\n\nSolve **five** _quick_ tasks, see [rules](https://x.dev):\n\n- one\n- [ ] `two`\n1. three",
      ),
    ).toBe("Weekly Solve five quick tasks, see rules: one two three");
  });

  it("leaves plain text alone", () => {
    expect(markdownToText("Use snake_case_names, 2 * 3 * 4")).toBe(
      "Use snake_case_names, 2 * 3 * 4",
    );
  });
});
