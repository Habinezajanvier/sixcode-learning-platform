import { useEffect, useRef } from "react";
import { HEX_RADIUS, hexCenter, hexesBetween } from "@/app/lib/honeycomb";

const LIFETIME_MS = 700;
const COLORS = ["--brand-mint", "--brand-mint-deep", "--brand-teal"];

interface TrailCell {
  x: number;
  y: number;
  color: string;
  born: number;
}

function drawHexagon(
  context: CanvasRenderingContext2D,
  { x, y, color }: TrailCell,
  radius: number,
) {
  context.fillStyle = color;
  context.beginPath();
  for (let corner = 0; corner < 6; corner++) {
    const angle = (Math.PI / 3) * corner - Math.PI / 2;
    context.lineTo(x + radius * Math.cos(angle), y + radius * Math.sin(angle));
  }
  context.fill();
}

/**
 * Draws solid hexagons where the mouse passes over the canvas's parent; each shrinks
 * away. Nothing is drawn for touch, with reduced motion, or over `data-no-trail`
 * content, whose text it would sit behind. Idle until the mouse moves.
 */
export function usePointerTrail() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const host = canvas?.parentElement;
    if (!canvas || !host) return;

    const cells = new Map<string, TrailCell>();
    let last: { x: number; y: number } | null = null;
    let frame = 0;

    const draw = (now: number) => {
      const context = canvas.getContext("2d");
      if (!context) return;
      const scale = window.devicePixelRatio || 1;
      const width = Math.round(canvas.clientWidth * scale);
      const height = Math.round(canvas.clientHeight * scale);
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      context.setTransform(scale, 0, 0, scale, 0, 0);
      context.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
      for (const [key, cell] of cells) {
        const left = 1 - (now - cell.born) / LIFETIME_MS;
        if (left <= 0) cells.delete(key);
        else
          drawHexagon(
            context,
            cell,
            (HEX_RADIUS - 1) * Math.min(1, left * 1.5),
          );
      }
      frame = cells.size ? requestAnimationFrame(draw) : 0;
    };

    const onMove = (event: PointerEvent) => {
      if (
        event.pointerType !== "mouse" ||
        (event.target as Element).closest("[data-no-trail]") ||
        window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
      ) {
        last = null;
        return;
      }
      const box = canvas.getBoundingClientRect();
      const point = { x: event.clientX - box.left, y: event.clientY - box.top };
      const styles = getComputedStyle(canvas);
      const born = performance.now();
      for (const cell of hexesBetween(last ?? point, point)) {
        // Fixed per cell: some stay empty, so the trail reads as scattered, not a line.
        const pick = Math.abs(cell.column * 7 + cell.row * 13) % 5;
        if (pick >= COLORS.length) continue;
        cells.set(`${cell.column}:${cell.row}`, {
          ...hexCenter(cell),
          color: styles.getPropertyValue(COLORS[pick]),
          born,
        });
      }
      last = point;
      if (!frame && cells.size) frame = requestAnimationFrame(draw);
    };
    const onLeave = () => {
      last = null;
    };

    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerleave", onLeave);
    return () => {
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(frame);
    };
  }, []);

  return ref;
}
