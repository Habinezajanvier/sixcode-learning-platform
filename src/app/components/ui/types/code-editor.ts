import type { SiblingFile } from "@/app/lib/monaco";

export interface CodeEditorProps {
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
  height?: number | string;
  "aria-label"?: string;
  className?: string;
}
