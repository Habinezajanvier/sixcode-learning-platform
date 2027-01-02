import { useEffect, useRef, useState } from "react";

// Long enough to cross a gap or cut a corner on the way to the panel.
const LEAVE_DELAY = 150;

/**
 * A panel that opens on mouse hover, click or keyboard, and closes on leaving it, a
 * press or focus outside, or Escape. Spread `rootProps` on the element holding both
 * the trigger and the panel.
 */
export function useHoverDisclosure() {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const openedByHover = useRef(false);
  const leaveTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(leaveTimer.current), []);

  useEffect(() => {
    if (!open) return;
    const onPress = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (rootRef.current?.contains(document.activeElement)) {
        triggerRef.current?.focus();
      }
      setOpen(false);
    };
    document.addEventListener("pointerdown", onPress);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPress);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return {
    open,
    close: () => setOpen(false),
    rootRef,
    rootProps: {
      onPointerEnter: (event: React.PointerEvent) => {
        if (event.pointerType !== "mouse") return;
        clearTimeout(leaveTimer.current);
        if (open) return;
        openedByHover.current = true;
        setOpen(true);
      },
      onPointerLeave: (event: React.PointerEvent) => {
        if (event.pointerType !== "mouse") return;
        leaveTimer.current = setTimeout(() => setOpen(false), LEAVE_DELAY);
      },
      onBlur: (event: React.FocusEvent) => {
        const next = event.relatedTarget;
        if (next && !event.currentTarget.contains(next)) setOpen(false);
      },
    },
    triggerRef,
    triggerProps: {
      "aria-expanded": open,
      onClick: () => {
        // Hover has already opened it under a mouse, so the first click must not close it.
        setOpen(!open || openedByHover.current);
        openedByHover.current = false;
      },
    },
  };
}
