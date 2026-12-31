import { useCallback, useEffect, useState } from "react";
import type { IdePanel } from "@/app/components/ide/PanelSwitcher";
import type { OutputTab } from "@/app/components/ide/OutputPanel";
import { defaultLanguage } from "@/app/lib/exercise";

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

/**
 * Which IDE panel is showing (below `lg`, one at a time) and which output tab;
 * `showOutput` brings a tab forward when a run or a submission reports.
 */
export function useWorkspacePanels() {
  const [panel, setPanel] = useState<IdePanel>("code");
  const [outputTab, setOutputTab] = useState<OutputTab>("console");
  const showOutput = useCallback((mode: OutputTab) => {
    setPanel("output");
    setOutputTab(mode);
  }, []);
  return { panel, setPanel, outputTab, setOutputTab, showOutput };
}

/** The IDE's panel state, shared by the practice and contest workspaces. */
export type WorkspacePanels = ReturnType<typeof useWorkspacePanels>;
