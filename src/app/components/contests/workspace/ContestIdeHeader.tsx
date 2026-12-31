import { ArrowLeft, Trophy } from "lucide-react";
import { Link } from "react-router";
import {
  IdeActions,
  type IdeActionsProps,
} from "@/app/components/ide/IdeActions";
import { Badge } from "@/app/components/ui/badge";
import { Button } from "@/app/components/ui/button";
import { Typography } from "@/app/components/ui/typography";
import { learnPaths } from "@/app/lib/learning";
import { ContestClock } from "./ContestClock";
import { ContestExerciseNavigator } from "./ContestExerciseNavigator";

interface ContestIdeHeaderProps extends IdeActionsProps {
  contest: IContestDetail;
  contestExercise: IContestExercise;
  registration: IContestRegistration | null | undefined;
  registrationReceivedAt: number;
}

export function ContestIdeHeader({
  contest,
  contestExercise,
  registration,
  registrationReceivedAt,
  ...actions
}: ContestIdeHeaderProps) {
  return (
    <header className="flex h-14 shrink-0 items-center gap-2 border-b px-3 sm:gap-3 sm:px-4">
      <Button asChild variant="ghost" size="icon" aria-label="Back to contest">
        <Link to={learnPaths.contest(contest.id)}>
          <ArrowLeft />
        </Link>
      </Button>
      <div className="min-w-0 flex-1">
        <Typography
          variant="caption"
          className="flex items-center gap-1.5 truncate"
        >
          <Badge variant="secondary" className="gap-1">
            <Trophy aria-hidden className="size-3" />
            Contest
          </Badge>
          <span className="truncate">{contest.title}</span>
        </Typography>
        <Typography variant="label" as="h1" className="block truncate">
          {contestExercise.exercise.title}
        </Typography>
      </div>
      {registration && contest.status === "active" && (
        <ContestClock
          deadlineAt={registration.deadlineAt}
          serverTime={registration.serverTime}
          receivedAt={registrationReceivedAt}
        />
      )}
      <ContestExerciseNavigator
        contest={contest}
        contestExerciseId={contestExercise.id}
      />
      <IdeActions {...actions} />
    </header>
  );
}
