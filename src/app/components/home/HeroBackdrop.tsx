import { PointerTrail } from "./PointerTrail";

/** The hero's depth: a still mint glow, and the trail that follows the mouse. Decorative. */
export function HeroBackdrop() {
  return (
    <>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-3/5 bg-[radial-gradient(50%_50%_at_50%_50%,var(--brand-mint),transparent)] opacity-25 dark:opacity-15"
      />
      <PointerTrail />
    </>
  );
}
