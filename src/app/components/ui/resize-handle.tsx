import { useRef, useState } from "react";
import type { ResizeHandleProps } from "./types/resize-handle";
import { cn } from "./utils";

const STEP = 16;
const LARGE_STEP = 64;

const KEY_DIRECTION: Record<
  ResizeHandleProps["axis"],
  Record<string, number>
> = {
  x: { ArrowLeft: -1, ArrowRight: 1 },
  y: { ArrowUp: -1, ArrowDown: 1 },
};

/** Drag, or focus and use the arrow keys (Shift for bigger steps, Home and End for the limits). */
export function ResizeHandle({
  axis,
  label,
  value,
  min,
  max,
  onValueChange,
  reverse = false,
  className,
}: ResizeHandleProps) {
  const drag = useRef<{ from: number; size: number } | null>(null);
  const [dragging, setDragging] = useState(false);
  const sign = reverse ? -1 : 1;

  const resize = (next: number) =>
    onValueChange(Math.round(Math.min(max, Math.max(min, next))));
  const position = (event: React.PointerEvent) =>
    axis === "x" ? event.clientX : event.clientY;

  const onKeyDown = (event: React.KeyboardEvent) => {
    const direction = KEY_DIRECTION[axis][event.key];
    if (event.key === "Home") resize(min);
    else if (event.key === "End") resize(max);
    else if (direction) {
      const step = event.shiftKey ? LARGE_STEP : STEP;
      resize(value + direction * sign * step);
    } else return;
    event.preventDefault();
  };

  const endDrag = () => {
    drag.current = null;
    setDragging(false);
  };

  return (
    <div
      role="separator"
      tabIndex={0}
      aria-label={label}
      aria-orientation={axis === "x" ? "vertical" : "horizontal"}
      aria-valuenow={value}
      aria-valuemin={min}
      aria-valuemax={max}
      data-dragging={dragging || undefined}
      onKeyDown={onKeyDown}
      onPointerDown={(event) => {
        if (event.button !== 0) return;
        // Capture keeps the drag alive over the editor, which would otherwise take the events.
        event.currentTarget.setPointerCapture(event.pointerId);
        drag.current = { from: position(event), size: value };
        setDragging(true);
      }}
      onPointerMove={(event) => {
        if (!drag.current) return;
        resize(
          drag.current.size + sign * (position(event) - drag.current.from),
        );
      }}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      className={cn(
        "relative z-10 shrink-0 touch-none bg-border outline-none select-none hover:bg-ring/60 focus-visible:bg-ring data-dragging:bg-ring",
        axis === "x"
          ? "w-px cursor-col-resize after:absolute after:-inset-x-1.5 after:inset-y-0"
          : "h-px cursor-row-resize after:absolute after:inset-x-0 after:-inset-y-1.5",
        className,
      )}
    />
  );
}
