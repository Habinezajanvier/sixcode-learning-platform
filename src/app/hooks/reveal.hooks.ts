import { useEffect, useRef, useState } from "react";

/** `idle` until the observer first reports, so content is never hidden without one. */
export type RevealState = "idle" | "hidden" | "shown";

/**
 * Tracks an element's first entry into the viewport. It is `hidden` only once seen to
 * be below the fold; content already on or above the screen goes straight to `shown`.
 */
export function useReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [state, setState] = useState<RevealState>("idle");

  useEffect(() => {
    if (!ref.current || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1];
        if (entry.isIntersecting || entry.boundingClientRect.top < 0) {
          setState("shown");
          observer.disconnect();
        } else {
          setState("hidden");
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return { ref, state };
}
