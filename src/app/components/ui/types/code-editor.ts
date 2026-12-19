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
  readOnly?: boolean;
  height?: number | string;
  "aria-label"?: string;
  className?: string;
}
