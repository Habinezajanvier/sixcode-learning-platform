export interface ResizeHandleProps {
  /** `x` sits between columns and changes a width; `y` sits between rows and changes a height. */
  axis: "x" | "y";
  /** Accessible name, e.g. "Resize instructions". */
  label: string;
  /** Current size in pixels. */
  value: number;
  min: number;
  max: number;
  onValueChange: (value: number) => void;
  /** Grow when dragged left or up, for a panel placed after the handle. */
  reverse?: boolean;
  className?: string;
}
