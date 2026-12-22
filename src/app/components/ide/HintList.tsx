import { Lightbulb } from "lucide-react";
import { useState } from "react";
import { Button } from "@/app/components/ui/button";
import { RichText } from "@/app/components/learning/RichText";

// Hints unlock one at a time so learners try each step before seeing the next nudge.
export function HintList({ hints }: { hints: string[] }) {
  const [revealed, setRevealed] = useState(0);

  if (hints.length === 0) return null;

  return (
    <div className="space-y-3">
      {hints.slice(0, revealed).map((hint, index) => (
        <div
          key={index}
          className="flex gap-2.5 rounded-xl border border-warning/40 bg-warning/5 px-3.5 py-3 text-sm"
        >
          <Lightbulb className="mt-0.5 size-4 shrink-0 text-warning" />
          <p>
            <RichText text={hint} />
          </p>
        </div>
      ))}
      {revealed < hints.length && (
        <Button
          variant="neutral"
          size="sm"
          onClick={() => setRevealed((count) => count + 1)}
        >
          <Lightbulb />
          Show hint {revealed + 1} of {hints.length}
        </Button>
      )}
    </div>
  );
}
