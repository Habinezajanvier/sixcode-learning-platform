export interface OutputLine {
  text: string;
  /** A line break follows the line; the last line of a text may have none. */
  lineBreak: boolean;
  /** It differs from the other side's line at the same place, character for character. */
  differs: boolean;
}

export interface OutputComparison {
  expected: OutputLine[];
  actual: OutputLine[];
  differs: boolean;
}

/** A text's lines, keeping whether each ends with a line break. */
export function splitLines(text: string): Omit<OutputLine, "differs">[] {
  if (text === "") return [];
  const parts = text.split("\n");
  const ended = parts.at(-1) === "";
  if (ended) parts.pop();
  return parts.map((line, index) => ({
    text: line,
    lineBreak: index < parts.length - 1 || ended,
  }));
}

/**
 * Lines of the expected and actual text, each marked where it differs from the
 * other's line at the same place. This is exact: the backend may ignore case or
 * whitespace, which the learner isn't told, so only use it on a wrong answer.
 */
export function compareOutputs(
  expected: string,
  actual: string,
): OutputComparison {
  const left = splitLines(expected);
  const right = splitLines(actual);
  const same = (
    a?: Omit<OutputLine, "differs">,
    b?: Omit<OutputLine, "differs">,
  ) => !!a && !!b && a.text === b.text && a.lineBreak === b.lineBreak;
  const mark = (lines: typeof left, other: typeof left) =>
    lines.map((line, i) => ({ ...line, differs: !same(line, other[i]) }));
  const marked = { expected: mark(left, right), actual: mark(right, left) };
  const differs = [...marked.expected, ...marked.actual].some((l) => l.differs);
  return { ...marked, differs };
}

export interface TextSegment {
  text: string;
  /** Whitespace, drawn as a visible symbol. */
  whitespace: boolean;
}

const SYMBOLS: Record<string, string> = { " ": "·", "\t": "→", "\r": "␍" };

/** A line split into runs, with spaces, tabs and carriage returns as visible symbols. */
export function visibleWhitespace(text: string): TextSegment[] {
  return (text.match(/[ \t\r]+|[^ \t\r]+/g) ?? []).map((run) =>
    /^[ \t\r]/.test(run)
      ? { text: [...run].map((c) => SYMBOLS[c]).join(""), whitespace: true }
      : { text: run, whitespace: false },
  );
}
