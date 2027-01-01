import { Alert } from "@/app/components/ui/alert";
import { StatGridCard } from "@/app/components/ui/stat-grid-card";
import { Typography } from "@/app/components/ui/typography";
import {
  type ParticipationOutcome,
  rankText,
  type ResultsStage,
} from "@/app/lib/contestResults";

interface MyResultProps {
  outcome: ParticipationOutcome;
  stage: ResultsStage;
  me: IContestStanding | null;
  registration: IContestRegistration | null;
  /** How many the backend ranked, when the full standings are visible. */
  ranked?: number;
  exerciseCount: number;
}

/** The learner's own result, as the backend ranked and scored it. */
export function MyResult({
  outcome,
  stage,
  me,
  registration,
  ranked,
  exerciseCount,
}: MyResultProps) {
  if (outcome === "absent") {
    return (
      <Typography variant="small" className="text-muted-foreground">
        You didn't take part in this contest.
      </Typography>
    );
  }
  if (outcome === "disqualified") {
    return (
      <Alert variant="warning" title="You were disqualified">
        {registration?.disqualificationReason ??
          "Your submissions don't count toward the results."}
      </Alert>
    );
  }
  if (outcome === "unscored" || !me) {
    return (
      <Typography variant="small" className="text-muted-foreground">
        You took part, but none of your submissions were scored.
      </Typography>
    );
  }

  return (
    <section aria-label="Your result">
      <StatGridCard
        stats={[
          {
            label: stage === "final" ? "Final rank" : "Provisional rank",
            value: rankText(me.rank, ranked),
          },
          { label: "Points", value: String(me.totalScore) },
          {
            label: "Solved",
            value: exerciseCount
              ? `${me.exercisesCompleted} of ${exerciseCount}`
              : String(me.exercisesCompleted),
          },
          { label: "Submissions", value: String(me.totalSubmissions) },
        ]}
      />
    </section>
  );
}
