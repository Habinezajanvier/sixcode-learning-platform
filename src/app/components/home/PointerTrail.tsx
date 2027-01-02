import { usePointerTrail } from "@/app/hooks/pointerTrail.hooks";

/**
 * Solid hexagons that trail the mouse behind a section's content. Place it directly in
 * a `relative isolate` section, and mark text it must stay clear of `data-no-trail`.
 */
export function PointerTrail() {
  return (
    <canvas
      ref={usePointerTrail()}
      aria-hidden
      className="pointer-events-none absolute inset-0 -z-10 size-full"
    />
  );
}
