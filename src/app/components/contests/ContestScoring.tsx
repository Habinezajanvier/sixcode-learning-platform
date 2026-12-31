import { Typography } from "@/app/components/ui/typography";

/**
 * How a contest is scored and ranked: the backend's one strategy, best submission per
 * exercise. Totals and ranks always come from the backend.
 */
export function ContestScoring({ contest }: { contest: IContestDetail }) {
  const weighted = contest.exercises?.some((e) => e.scoringWeight !== 1);
  const points = [
    "Your best submission for each exercise counts; a later, lower score never replaces it.",
    "An exercise's marks are scaled to its contest points, so passing every test earns them all.",
    weighted
      ? "Some exercises are weighted: their points are multiplied before they're added to your total."
      : "Your total is the sum of your points across the exercises.",
    "Higher totals rank first. On a tie, whoever reached their score earlier ranks higher.",
  ];

  return (
    <ul className="list-disc space-y-1.5 pl-5">
      {points.map((point) => (
        <li key={point}>
          <Typography variant="small" as="span">
            {point}
          </Typography>
        </li>
      ))}
    </ul>
  );
}
