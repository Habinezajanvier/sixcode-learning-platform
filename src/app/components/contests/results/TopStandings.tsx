import { Link } from "react-router";
import { Button } from "@/app/components/ui/button";
import { Typography } from "@/app/components/ui/typography";
import { learnPaths } from "@/app/lib/learning";

const SHOWN = 3;

interface TopStandingsProps {
  contestId: string;
  leaderboard: IContestLeaderboard;
}

/** The top of the backend's standings, with the way to the rest; nothing re-ranked here. */
export function TopStandings({ contestId, leaderboard }: TopStandingsProps) {
  const { standings } = leaderboard;
  const top = standings?.items.slice(0, SHOWN) ?? [];

  return (
    <section aria-labelledby="top-standings" className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <Typography variant="label" as="h3" id="top-standings">
          Top of the leaderboard
        </Typography>
        {standings && (
          <Button asChild variant="neutral" size="sm">
            <Link to={learnPaths.contestLeaderboard(contestId)}>
              Full leaderboard
            </Link>
          </Button>
        )}
      </div>
      {!standings ? (
        <Typography variant="small" className="text-muted-foreground">
          This contest's standings aren't published, so only your own result is
          shown.
        </Typography>
      ) : top.length === 0 ? (
        <Typography variant="small" className="text-muted-foreground">
          Nobody scored in this contest.
        </Typography>
      ) : (
        <ol className="divide-y rounded-xl border">
          {top.map((entry) => (
            <li
              key={entry.participantId}
              className="flex items-center gap-3 px-4 py-3 text-sm"
            >
              <span className="w-10 font-mono tabular-nums">
                {entry.rank === null ? "—" : `#${entry.rank}`}
              </span>
              <span className="flex-1 truncate font-medium">
                {entry.name ?? "Participant"}
              </span>
              <span className="tabular-nums">{entry.totalScore} points</span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
