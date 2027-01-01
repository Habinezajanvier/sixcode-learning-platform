import { StatGridCard } from "@/app/components/ui/stat-grid-card";
import { timeAgo } from "@/app/lib/format";

interface MyStandingProps {
  me: IContestStanding;
  exerciseCount: number;
}

/** The learner's own line of the leaderboard, as the backend ranks it. */
export function MyStanding({ me, exerciseCount }: MyStandingProps) {
  return (
    <section aria-label="Your standing">
      <StatGridCard
        stats={[
          {
            label: "Your rank",
            value: me.rank === null ? "Unranked" : `#${me.rank}`,
          },
          { label: "Points", value: String(me.totalScore) },
          {
            label: "Solved",
            value: exerciseCount
              ? `${me.exercisesCompleted} of ${exerciseCount}`
              : String(me.exercisesCompleted),
          },
          {
            label: "Last improved",
            value: me.lastImprovedAt ? timeAgo(me.lastImprovedAt) : "—",
          },
        ]}
      />
    </section>
  );
}
