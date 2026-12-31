import type { SiblingFile } from "@/app/lib/monaco";
import type { FormatFailure } from "@/app/lib/pythonFormatter";

/** Commands a parent can send to a mounted editor. */
export interface CodeEditorHandle {
  /** Formats the file with Monaco's formatter for its language; `false` when there is none. */
  format: () => Promise<boolean>;
  focus: () => void;
  /** Moves the cursor to a 1-based line and column, scrolls it into view and focuses. */
  revealPosition: (line: number, column?: number) => void;
}

export interface CodeEditorProps {
  ref?: React.Ref<CodeEditorHandle>;
  /** Controlled source; pair with `onChange`. */
  value?: string;
  /** Initial source for an uncontrolled editor. */
  defaultValue?: string;
  /** Any Monaco language id, e.g. `typescript`, `python`, `sql`. */
  language?: string;
  /** Model URI — give each file its own path so undo history and edits stay separate. */
  path?: string;
  onChange?: (value: string) => void;
  /**
   * Other files of the same project, registered on mount so imports between files
   * resolve before the learner opens them.
   */
  siblingFiles?: SiblingFile[];
  readOnly?: boolean;
  /** In pixels; line height follows. Defaults to 14. */
  fontSize?: number;
  /** Wrap long lines at the editor's width instead of scrolling sideways. */
  wordWrap?: boolean;
  /** Formatting this file did nothing: its formatter didn't load, or the code doesn't parse. */
  onFormatFailure?: (reason: FormatFailure) => void;
  height?: number | string;
  "aria-label"?: string;
  className?: string;
}
