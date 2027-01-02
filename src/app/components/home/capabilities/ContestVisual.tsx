import { Timer } from "lucide-react";

const EXERCISES = [
  { letter: "A", title: "Count the vowels", points: "100/100" },
  { letter: "B", title: "Longest streak", points: "60/100" },
  { letter: "C", title: "Merge the schedules", points: "—" },
];

export function ContestVisual() {
  return (
    <div className="rounded-xl border bg-background text-sm">
      <div className="flex items-center justify-between border-b px-4 py-3">
        <span className="flex items-center gap-2 text-muted-foreground">
          <Timer className="size-4" />
          Time left
        </span>
        <span className="font-mono tabular-nums">00:42:18</span>
      </div>
      <ul className="divide-y">
        {EXERCISES.map(({ letter, title, points }) => (
          <li key={letter} className="flex items-center gap-3 px-4 py-3">
            <span className="font-mono text-brand">{letter}</span>
            <span className="min-w-0 flex-1">{title}</span>
            <span className="font-mono text-xs text-muted-foreground tabular-nums">
              {points}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
