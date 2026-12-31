import { Keyboard } from "lucide-react";
import { Button } from "@/app/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/app/components/ui/dialog";
import { isApplePlatform, shortcutKeys } from "@/app/lib/keyboard";

interface Shortcut {
  action: string;
  keys: string[];
  /** Where Monaco binds the action differently on Apple devices. */
  apple?: string[];
}

const SHORTCUTS: Shortcut[] = [
  { action: "Run code", keys: ["Mod", "Enter"] },
  { action: "Format file", keys: ["Shift", "Alt", "F"] },
  { action: "Find", keys: ["Mod", "F"] },
  {
    action: "Find and replace",
    keys: ["Mod", "H"],
    apple: ["Alt", "Mod", "F"],
  },
  { action: "Comment or uncomment lines", keys: ["Mod", "/"] },
  { action: "Select the next match", keys: ["Mod", "D"] },
  { action: "Move line up or down", keys: ["Alt", "↑/↓"] },
  { action: "Copy line down", keys: ["Shift", "Alt", "↓"] },
  { action: "Add a cursor below", keys: ["Mod", "Alt", "↓"] },
  { action: "Undo · Redo", keys: ["Mod", "Z", "·", "Mod", "Shift", "Z"] },
  {
    action: "Let Tab move focus out of the editor",
    keys: ["Ctrl", "M"],
    apple: ["Ctrl", "Shift", "M"],
  },
  { action: "Every editor command", keys: ["F1"] },
];

export function ShortcutsDialog() {
  const apple = isApplePlatform();

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="size-8"
          aria-label="Keyboard shortcuts"
          title="Keyboard shortcuts"
        >
          <Keyboard />
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Keyboard shortcuts</DialogTitle>
          <DialogDescription>
            There's no need to save: your work saves as you type.
          </DialogDescription>
        </DialogHeader>
        <dl className="divide-y text-sm">
          {SHORTCUTS.map(({ action, keys, apple: appleKeys }) => (
            <div
              key={action}
              className="flex items-center justify-between gap-4 py-2"
            >
              <dt className="text-muted-foreground">{action}</dt>
              <dd className="flex shrink-0 gap-1">
                {shortcutKeys(apple && appleKeys ? appleKeys : keys, apple).map(
                  (key, index) =>
                    key === "·" ? (
                      <span key={index} aria-hidden>
                        ·
                      </span>
                    ) : (
                      <kbd
                        key={index}
                        className="rounded border bg-muted px-1.5 font-mono text-xs"
                      >
                        {key}
                      </kbd>
                    ),
                )}
              </dd>
            </div>
          ))}
        </dl>
      </DialogContent>
    </Dialog>
  );
}
