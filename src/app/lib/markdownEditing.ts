/** What a formatting button or shortcut does to the selected text. */
export type MarkdownFormat =
  | "heading"
  | "bold"
  | "italic"
  | "quote"
  | "code"
  | "link"
  | "ordered"
  | "bullets"
  | "tasks";

/** Replaces `from`–`to` with `insert`, then selects `start`–`end` in the new text. */
export interface MarkdownEdit {
  from: number;
  to: number;
  insert: string;
  start: number;
  end: number;
}

const LINE_FORMATS = {
  heading: { has: /^#{1,6} /, prefix: () => "### " },
  quote: { has: /^> /, prefix: () => "> " },
  ordered: { has: /^\d+\. /, prefix: (i: number) => `${i + 1}. ` },
  // A task is a bullet too: turning bullets on must not read it as one.
  bullets: { has: /^[-*+] (?!\[[ xX]\] )/, prefix: () => "- " },
  tasks: { has: /^[-*+] \[[ xX]\] /, prefix: () => "- [ ] " },
};

const LIST_MARKER = /^(?:[-*+] \[[ xX]\] |[-*+] |\d+\. )/;

/** Turns a prefix on or off for every line the selection touches. */
function formatLines(
  text: string,
  start: number,
  end: number,
  format: keyof typeof LINE_FORMATS,
): MarkdownEdit {
  const { has, prefix } = LINE_FORMATS[format];
  const from = text.lastIndexOf("\n", start - 1) + 1;
  const newline = text.indexOf("\n", end);
  const to = newline === -1 ? text.length : newline;
  const lines = text.slice(from, to).split("\n");
  const filled = lines.filter((line) => line.trim());
  const isOn = filled.length > 0 && filled.every((line) => has.test(line));
  const replaces =
    format === "heading" ? has : format === "quote" ? null : LIST_MARKER;

  let count = 0;
  const insert = lines
    .map((line) => {
      if (!line.trim() && lines.length > 1) return line;
      if (isOn) return line.replace(has, "");
      return prefix(count++) + (replaces ? line.replace(replaces, "") : line);
    })
    .join("\n");
  const caret = from + insert.length;
  return {
    from,
    to,
    insert,
    start: start === end ? caret : from,
    end: caret,
  };
}

/** Wraps the selection in `mark`, or unwraps it when it already is. */
function wrap(
  text: string,
  start: number,
  end: number,
  mark: string,
): MarkdownEdit {
  const selected = text.slice(start, end);
  const size = mark.length;
  if (
    text.slice(Math.max(0, start - size), start) === mark &&
    text.slice(end, end + size) === mark
  ) {
    return {
      from: start - size,
      to: end + size,
      insert: selected,
      start: start - size,
      end: end - size,
    };
  }
  if (
    selected.length >= size * 2 &&
    selected.startsWith(mark) &&
    selected.endsWith(mark)
  ) {
    const insert = selected.slice(size, -size);
    return { from: start, to: end, insert, start, end: start + insert.length };
  }
  return {
    from: start,
    to: end,
    insert: mark + selected + mark,
    start: start + size,
    end: end + size,
  };
}

/** The edit that applies a format to the selection, or takes it off again. */
export function formatMarkdown(
  text: string,
  selectionStart: number,
  selectionEnd: number,
  format: MarkdownFormat,
): MarkdownEdit {
  if (format in LINE_FORMATS) {
    return formatLines(
      text,
      selectionStart,
      selectionEnd,
      format as keyof typeof LINE_FORMATS,
    );
  }

  // Markdown ignores marks with a space inside them, so they go around the words.
  const raw = text.slice(selectionStart, selectionEnd);
  const blank = !raw.trim();
  const start = blank
    ? selectionStart
    : selectionStart + raw.length - raw.trimStart().length;
  const end = blank
    ? selectionEnd
    : selectionEnd - (raw.length - raw.trimEnd().length);
  const selected = text.slice(start, end);

  if (format === "bold") return wrap(text, start, end, "**");
  if (format === "italic") return wrap(text, start, end, "_");
  if (format === "link") {
    const urlStart = start + selected.length + 3;
    return {
      from: start,
      to: end,
      insert: `[${selected}](url)`,
      start: selected ? urlStart : start + 1,
      end: selected ? urlStart + 3 : start + 1,
    };
  }
  if (!selected.includes("\n")) return wrap(text, start, end, "`");
  const before = start > 0 && text[start - 1] !== "\n" ? "\n" : "";
  const after = end < text.length && text[end] !== "\n" ? "\n" : "";
  const codeStart = start + before.length + 4;
  return {
    from: start,
    to: end,
    insert: `${before}\`\`\`\n${selected}\n\`\`\`${after}`,
    start: codeStart,
    end: codeStart + selected.length,
  };
}

/**
 * Formats a textarea's selection as if it were typed, so the form hears about it
 * and the browser's undo still works.
 */
export function formatTextarea(
  textarea: HTMLTextAreaElement,
  format: MarkdownFormat,
) {
  const edit = formatMarkdown(
    textarea.value,
    textarea.selectionStart,
    textarea.selectionEnd,
    format,
  );
  textarea.focus();
  textarea.setSelectionRange(edit.from, edit.to);
  // Deprecated, but the only way to edit a textarea that keeps its undo history.
  const typed =
    typeof document.execCommand === "function" &&
    (edit.insert
      ? document.execCommand("insertText", false, edit.insert)
      : document.execCommand("delete"));
  if (!typed) {
    textarea.setRangeText(edit.insert, edit.from, edit.to, "end");
    textarea.dispatchEvent(new Event("input", { bubbles: true }));
  }
  textarea.setSelectionRange(edit.start, edit.end);
}
