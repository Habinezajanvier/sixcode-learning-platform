import { SampleDataBadge } from "@/app/components/dashboard/SampleDataBadge";
import { StatusBadge } from "@/app/components/ui/status-badge";
import { Typography } from "@/app/components/ui/typography";
import { contestStatus } from "@/app/lib/contest";
import { SampleLeaderboard } from "./SampleLeaderboard";

const EXERCISES = [
  { letter: "A", title: "Count the vowels" },
  { letter: "B", title: "Longest streak" },
  { letter: "C", title: "Merge the schedules" },
];

/** A contest under way, on made-up people and scores; its clock doesn't run. */
export function ContestPreview() {
  return (
    <div
      role="group"
      aria-label="Sample contest"
      className="grid overflow-hidden rounded-2xl border bg-card shadow-xl lg:grid-cols-[1fr_1.5fr]"
    >
      <div className="flex flex-col gap-6 border-b p-5 sm:p-6 lg:border-r lg:border-b-0">
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            <StatusBadge {...contestStatus("active")} />
            <SampleDataBadge />
          </div>
          <Typography variant="h3" className="text-xl">
            Strings and lists sprint
          </Typography>
        </div>
        <div>
          <Typography variant="caption" as="p">
            Time left
          </Typography>
          <p className="font-mono text-4xl font-medium tracking-tight tabular-nums">
            00:42:18
          </p>
        </div>
        <ul className="mt-auto divide-y border-t text-sm">
          {EXERCISES.map(({ letter, title }) => (
            <li key={letter} className="flex items-center gap-3 py-3 last:pb-0">
              <span className="font-mono text-brand">{letter}</span>
              <span className="min-w-0 flex-1">{title}</span>
              <span className="text-xs text-muted-foreground">100 points</span>
            </li>
          ))}
        </ul>
      </div>
      <SampleLeaderboard />
    </div>
  );
}
