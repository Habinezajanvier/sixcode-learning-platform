import { useEffect, useState } from "react";

interface PanelSizeLimits {
  initial: number;
  min: number;
  max: number;
}

/** A panel size in pixels, kept within its limits and remembered in this browser. */
export function usePanelSize(
  storageKey: string,
  { initial, min, max }: PanelSizeLimits,
) {
  const [size, setSize] = useState(() => {
    const stored = Number(localStorage.getItem(storageKey));
    return stored > 0 ? stored : initial;
  });

  useEffect(() => {
    localStorage.setItem(storageKey, String(size));
  }, [storageKey, size]);

  return [Math.min(max, Math.max(min, size)), setSize] as const;
}
