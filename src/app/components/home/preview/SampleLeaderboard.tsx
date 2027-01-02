import { Badge } from "@/app/components/ui/badge";
import { Typography } from "@/app/components/ui/typography";
import { cn } from "@/app/components/ui/utils";

const STANDINGS = [
  { rank: 1, name: "Amina", scores: [100, 100, 100], total: 300 },
  { rank: 2, name: "Jonas", scores: [100, 100, 60], total: 260 },
  { rank: 3, name: "Learner", scores: [100, 60, null], total: 160, me: true },
  { rank: 4, name: "Priya", scores: [100, 30, null], total: 130 },
  { rank: 5, name: "Mateo", scores: [70, null, null], total: 70 },
];

const cell = "px-3 py-3 text-right font-mono tabular-nums";

export function SampleLeaderboard() {
  return (
    <div className="min-w-0 py-5 sm:py-6">
      <Typography
        variant="label"
        as="h4"
        id="sample-leaderboard"
        className="px-5 sm:px-6"
      >
        Leaderboard
      </Typography>
      <table
        aria-labelledby="sample-leaderboard"
        className="mt-3 w-full text-sm"
      >
        <thead className="text-xs text-muted-foreground">
          <tr className="border-b">
            <th scope="col" className="py-2 pl-5 text-left font-normal sm:pl-6">
              Rank
            </th>
            <th scope="col" className="px-3 py-2 text-left font-normal">
              Participant
            </th>
            {["A", "B", "C"].map((letter) => (
              <th
                key={letter}
                scope="col"
                className="px-3 py-2 text-right font-normal max-sm:hidden"
              >
                {letter}
              </th>
            ))}
            <th
              scope="col"
              className="py-2 pr-5 pl-3 text-right font-normal sm:pr-6"
            >
              Points
            </th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {STANDINGS.map(({ rank, name, scores, total, me }) => (
            <tr key={rank} className={cn(me && "bg-brand/10")}>
              <td className="py-3 pl-5 font-mono tabular-nums sm:pl-6">
                #{rank}
              </td>
              <th scope="row" className="px-3 py-3 text-left font-medium">
                {name}
                {me && (
                  <Badge
                    variant="secondary"
                    className="ml-2 text-accent-foreground"
                  >
                    You
                  </Badge>
                )}
              </th>
              {scores.map((score, index) => (
                <td
                  key={index}
                  className={cn(cell, "text-muted-foreground max-sm:hidden")}
                >
                  {score ?? "—"}
                </td>
              ))}
              <td className={cn(cell, "pr-5 font-semibold sm:pr-6")}>
                {total}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
