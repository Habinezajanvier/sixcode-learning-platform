import { useEffect, useState } from "react";

export interface EditorSettings {
  fontSize: number;
  wordWrap: boolean;
}

/** The font sizes learners pick from, in pixels. */
export const EDITOR_FONT_SIZES = [
  { value: 12, label: "Small" },
  { value: 14, label: "Medium" },
  { value: 16, label: "Large" },
  { value: 18, label: "Extra large" },
];

const KEY = "editor-settings";
const DEFAULTS: EditorSettings = { fontSize: 14, wordWrap: false };

function readSettings(): EditorSettings {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    if (!saved || typeof saved !== "object") return DEFAULTS;
    const { fontSize, wordWrap } = saved as Partial<EditorSettings>;
    return {
      fontSize: EDITOR_FONT_SIZES.some((size) => size.value === fontSize)
        ? fontSize!
        : DEFAULTS.fontSize,
      wordWrap: typeof wordWrap === "boolean" ? wordWrap : DEFAULTS.wordWrap,
    };
  } catch {
    return DEFAULTS;
  }
}

/** The learner's editor preferences, shared by every exercise and remembered in this browser. */
export function useEditorSettings() {
  const [settings, setSettings] = useState(readSettings);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(settings));
    } catch {
      // A preference that isn't remembered still applies for this visit.
    }
  }, [settings]);

  const update = (patch: Partial<EditorSettings>) =>
    setSettings((current) => ({ ...current, ...patch }));

  return [settings, update] as const;
}
