import { useCallback, useEffect, useMemo } from "react";

const storageKey = (lessonId: string) => `lesson-position:${lessonId}`;

function readPosition(lessonId: string) {
  try {
    return Number(localStorage.getItem(storageKey(lessonId))) || 0;
  } catch {
    return 0;
  }
}

/**
 * Remembers how far down a lesson the learner has scrolled, on this device, so
 * they can pick up there next time. Returns the position saved before this visit
 * and `forget`, for when the lesson is finished.
 */
export function useReadingPosition(
  lessonId: string | undefined,
  track: boolean,
) {
  // Read once per lesson: what this visit saves must not move the resume point.
  const saved = useMemo(
    () => (lessonId ? readPosition(lessonId) : 0),
    [lessonId],
  );

  useEffect(() => {
    if (!lessonId || !track) return;
    let frame = 0;
    const save = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        try {
          localStorage.setItem(
            storageKey(lessonId),
            String(Math.round(window.scrollY)),
          );
        } catch {
          // Storage can be full or blocked; resuming is a convenience.
        }
      });
    };
    window.addEventListener("scroll", save, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", save);
    };
  }, [lessonId, track]);

  const forget = useCallback(() => {
    if (lessonId) localStorage.removeItem(storageKey(lessonId));
  }, [lessonId]);

  return { saved, forget };
}
