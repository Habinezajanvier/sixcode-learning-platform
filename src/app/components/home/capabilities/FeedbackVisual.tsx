import { Check, X } from "lucide-react";

const TESTS = [
  { label: "Finds the longest word", passed: true },
  { label: "Handles a single word", passed: true },
  { label: "Handles an empty list", passed: false },
];

export function FeedbackVisual() {
  return (
    <ul className="divide-y rounded-xl border bg-background text-sm">
      {TESTS.map(({ label, passed }) => (
        <li key={label} className="flex items-center gap-2.5 px-4 py-3">
          {passed ? (
            <Check className="size-4 shrink-0 text-success" />
          ) : (
            <X className="size-4 shrink-0 text-destructive" />
          )}
          <span className="min-w-0 flex-1">{label}</span>
          <span className="text-xs text-muted-foreground">
            {passed ? "Passed" : "Wrong answer"}
          </span>
        </li>
      ))}
    </ul>
  );
}
