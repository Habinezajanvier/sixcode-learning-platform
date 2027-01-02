import { useEffect, useState } from "react";

const ASSESSING_MS = 1200;

/** Replays an assessment for the landing page's sample: a pause, then the stored result. */
export function useSampleSubmission() {
  const [assessing, setAssessing] = useState(false);

  useEffect(() => {
    if (!assessing) return;
    const timer = setTimeout(() => setAssessing(false), ASSESSING_MS);
    return () => clearTimeout(timer);
  }, [assessing]);

  return {
    assessing,
    submit: () => setAssessing(true),
    cancel: () => setAssessing(false),
  };
}
