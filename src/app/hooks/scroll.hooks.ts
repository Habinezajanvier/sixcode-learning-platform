import { useSyncExternalStore } from "react";

function subscribe(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true });
  return () => window.removeEventListener("scroll", onChange);
}

/** Whether the page has left its top, for chrome that sits flush until then. */
export function useScrolled(offset = 8) {
  return useSyncExternalStore(subscribe, () => window.scrollY > offset);
}
