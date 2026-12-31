/** Whether shortcuts use ⌘ and ⌥ (macOS, iOS) rather than Ctrl and Alt. */
export function isApplePlatform() {
  return /Mac|iPhone|iPad|iPod/.test(navigator.userAgent);
}

const APPLE_KEYS: Record<string, string> = {
  Mod: "⌘",
  Ctrl: "⌃",
  Alt: "⌥",
  Shift: "⇧",
};

/** A shortcut spelled for this platform: `Mod` is ⌘ on Apple devices and Ctrl elsewhere. */
export function shortcutKeys(keys: string[], apple = isApplePlatform()) {
  return keys.map((key) =>
    apple ? (APPLE_KEYS[key] ?? key) : key === "Mod" ? "Ctrl" : key,
  );
}
