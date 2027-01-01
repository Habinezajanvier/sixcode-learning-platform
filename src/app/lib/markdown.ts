import { lessonMedia, type LessonMedia } from "@/app/lib/lessonMedia";

/** A heading the lesson's table of contents links to. */
export interface LessonHeading {
  id: string;
  text: string;
  /** Markdown level: 1 for `#`, 2 for `##`. */
  level: number;
  /** One-based source line, which the renderer uses to give the heading its id. */
  line: number;
}

const FENCE = /^\s*(```|~~~)/;
const HEADING = /^(#{1,6})\s+(.+?)\s*#*\s*$/;

/** A URL fragment for a heading's text. */
export function slugify(text: string) {
  return (
    text
      .toLowerCase()
      .replace(/[`*_~[\]()]/g, "")
      .replace(/[^\p{L}\p{N}]+/gu, "-")
      .replace(/^-|-$/g, "") || "section"
  );
}

/** Hands out heading ids in document order, numbering repeats ("setup", "setup-2"). */
function createSlugger() {
  const seen = new Map<string, number>();
  return (text: string) => {
    const slug = slugify(text);
    const count = (seen.get(slug) ?? 0) + 1;
    seen.set(slug, count);
    return count === 1 ? slug : `${slug}-${count}`;
  };
}

/** Headings outside code blocks, in order, with the ids the renderer gives them. */
export function extractHeadings(markdown: string): LessonHeading[] {
  const slug = createSlugger();
  const headings: LessonHeading[] = [];
  let inFence = false;

  for (const [index, line] of markdown.split("\n").entries()) {
    if (FENCE.test(line)) inFence = !inFence;
    if (inFence) continue;
    const match = HEADING.exec(line);
    if (!match) continue;
    const text = match[2].replace(/[`*_~]/g, "");
    headings.push({
      id: slug(text),
      text,
      level: match[1].length,
      line: index + 1,
    });
  }
  return headings;
}

/**
 * Drops a leading `# Title` that repeats the lesson title, which the page
 * already shows as its heading.
 */
export function stripLeadingTitle(markdown: string, title: string) {
  const match = /^\s*#\s+(.+?)\s*\n/.exec(markdown);
  if (!match || slugify(match[1]) !== slugify(title)) return markdown;
  return markdown.slice(match[0].length);
}

/** Markdown as one plain line, for cards and previews too small to render it. */
export function markdownToText(markdown: string) {
  return markdown
    .replace(/^\s*(?:```|~~~).*$/gm, "")
    .replace(/^\s*(?:#{1,6}|>|[-*+](?: \[[ xX]\])?|\d+\.)\s+/gm, "")
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/(\*\*|~~|`|\*)(?=\S)(.+?)(?<=\S)\1/g, "$2")
    .replace(/(?<!\w)(__?)(?=\S)(.+?)(?<=\S)\1(?!\w)/g, "$2")
    .replace(/\s+/g, " ")
    .trim();
}

/** A lesson ready to render: its media (if any), the Markdown body and its headings. */
export interface LessonDocument {
  media?: LessonMedia;
  body: string;
  headings: LessonHeading[];
}

/** Prepares a lesson for reading, whatever its content type. */
export function lessonDocument(lesson: ILesson): LessonDocument {
  const body = stripLeadingTitle(lesson.content?.trim() ?? "", lesson.title);
  return {
    media: lessonMedia(lesson),
    body,
    headings: extractHeadings(body),
  };
}
