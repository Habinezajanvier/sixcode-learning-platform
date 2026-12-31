import { useCallback, useEffect, useState } from "react";
import { runJavaScript, type RunResult } from "@/app/lib/codeRunner";
import { defaultLanguage } from "@/app/lib/exercise";

/** Runs browser-executable code and keeps the latest result for the console. */
export function useCodeRunner(canRun: boolean) {
  const [result, setResult] = useState<RunResult | null>(null);
  const [isRunning, setIsRunning] = useState(false);

  const run = useCallback(
    async (code: string) => {
      if (!canRun) return;
      setIsRunning(true);
      setResult(await runJavaScript(code));
      setIsRunning(false);
    },
    [canRun],
  );

  return { result, isRunning, canRun, run, clear: () => setResult(null) };
}

/**
 * IDE shortcuts that work even while the editor has focus: Ctrl/⌘ + Enter runs the
 * code, and Ctrl/⌘ + S is swallowed, since work saves as you type and the browser
 * would otherwise offer to save the page.
 */
export function useIdeShortcuts(run: () => void) {
  // Capture phase, because Monaco claims these keys before the event bubbles.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!(event.metaKey || event.ctrlKey)) return;
      if (event.key === "Enter") {
        event.preventDefault();
        event.stopPropagation();
        run();
      } else if (event.key.toLowerCase() === "s" && !event.altKey) {
        event.preventDefault();
      }
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [run]);
}

const languageKey = (exerciseId: string) => `exercise-language:${exerciseId}`;

/**
 * The language the learner works in, remembered per exercise in this browser. A
 * remembered language the exercise no longer offers falls back to its default.
 */
export function useExerciseLanguage(exercise: IExerciseDetail) {
  const [languageId, setLanguageId] = useState(() => {
    const stored = localStorage.getItem(languageKey(exercise.id));
    return exercise.languages.some((l) => l.id === stored)
      ? stored!
      : defaultLanguage(exercise)?.id;
  });

  const choose = (id: string) => {
    setLanguageId(id);
    try {
      localStorage.setItem(languageKey(exercise.id), id);
    } catch {
      // The choice still applies for this visit.
    }
  };

  return [languageId, choose] as const;
}
