import { Check, Circle, Code2 } from "lucide-react";
import { cn } from "@/app/components/ui/utils";

const ITEMS = [
  { label: "HTML & CSS Basics", kind: "done", depth: 0 },
  { label: "JavaScript Essentials", kind: "current", depth: 0 },
  { label: "Values and variables", kind: "done", depth: 1 },
  { label: "Writing functions", kind: "current", depth: 1 },
  { label: "Exercise: Say hello", kind: "exercise", depth: 1 },
] as const;

const ICONS = { done: Check, current: Circle, exercise: Code2 };

export function PathVisual() {
  return (
    <div className="rounded-xl border bg-background p-4 text-sm">
      <p className="font-medium">Frontend Foundations</p>
      <ul className="mt-3 space-y-1">
        {ITEMS.map(({ label, kind, depth }) => {
          const Icon = ICONS[kind];
          return (
            <li
              key={label}
              className={cn(
                "flex items-center gap-2.5 rounded-md px-2 py-1.5",
                depth === 1 && "ml-6",
                kind === "current" && depth === 1 && "bg-brand/10",
                kind === "done" && "text-muted-foreground",
              )}
            >
              <Icon
                className={cn(
                  "size-4 shrink-0",
                  kind === "done" && "text-success",
                  kind === "current" && "text-brand",
                  kind === "exercise" && "text-muted-foreground",
                )}
              />
              {label}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
