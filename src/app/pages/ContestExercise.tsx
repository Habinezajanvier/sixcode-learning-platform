import { useParams } from "react-router";
import { ContestGate } from "@/app/components/contests/workspace/ContestGate";
import { ContestIde } from "@/app/components/contests/workspace/ContestIde";
import { ErrorState } from "@/app/components/ui/error-state";
import { Skeleton } from "@/app/components/ui/skeleton";
import {
  useContest,
  useContestExercise,
  useContestRegistration,
} from "@/app/hooks/contests.hooks";
import { isAppError } from "@/app/lib/api/axios";
import { isUuid, notFound } from "@/app/lib/ids";

const COMPETING: ContestParticipantStatus[] = ["registered", "active"];

function Loading() {
  return (
    <div className="flex flex-1 flex-col" aria-busy="true" aria-label="Loading">
      <Skeleton className="h-14 rounded-none" />
      <div className="grid flex-1 gap-px lg:grid-cols-[26rem_1fr]">
        <Skeleton className="hidden rounded-none opacity-60 lg:block" />
        <Skeleton className="rounded-none opacity-40" />
      </div>
    </div>
  );
}

export function ContestExercise() {
  const { contestId, contestExerciseId } = useParams();
  const contest = useContest(contestId);
  const registration = useContestRegistration(contestId);
  const contestExercise = contest.data?.exercises?.find(
    (e) => e.id === contestExerciseId,
  );
  const status = registration.data?.status;
  // The backend serves contest exercises to registered participants only.
  const competing = !!status && COMPETING.includes(status);
  const exercise = useContestExercise(
    contestId,
    contestExercise?.id,
    competing,
  );

  const valid = isUuid(contestId) && isUuid(contestExerciseId);
  const error = valid
    ? (contest.error ?? registration.error)
    : notFound("Contest exercise");
  if (error) {
    return (
      <div className="m-auto w-full max-w-xl p-6">
        <ErrorState
          error={error}
          entity="contest"
          onRetry={() => {
            void contest.refetch();
            void registration.refetch();
          }}
        />
      </div>
    );
  }
  if (!contest.data || registration.isPending) return <Loading />;

  const id = contest.data.id;
  if (!contest.data.exercises) {
    return (
      <ContestGate
        contestId={id}
        title="Not open yet"
        description="The contest's exercises open for everyone when it starts."
      />
    );
  }
  if (!contestExercise) {
    return (
      <ContestGate
        contestId={id}
        title="Exercise not found"
        description="This exercise isn't part of the contest."
      />
    );
  }
  if (!competing) {
    return (
      <ContestGate
        contestId={id}
        {...(status === "disqualified"
          ? {
              title: "You were disqualified",
              description: "You can no longer open this contest's exercises.",
            }
          : contest.data.status === "active"
            ? {
                title: "Register to take part",
                description:
                  "Register on the contest page to open its exercises and submit.",
              }
            : {
                title: "For participants only",
                description:
                  "Only learners who took part in this contest can open its exercises.",
              })}
      />
    );
  }
  if (exercise.error) {
    return isAppError(exercise.error) && exercise.error.statusCode === 404 ? (
      <ContestGate
        contestId={id}
        title="Exercise not found"
        description="This exercise isn't part of the contest."
      />
    ) : (
      <div className="m-auto w-full max-w-xl p-6">
        <ErrorState
          error={exercise.error}
          entity="exercise"
          onRetry={() => void exercise.refetch()}
        />
      </div>
    );
  }
  if (!exercise.data) return <Loading />;

  return (
    <ContestIde
      key={contestExercise.id}
      contest={contest.data}
      contestExercise={contestExercise}
      exercise={exercise.data}
      registration={registration.data}
      registrationReceivedAt={registration.dataUpdatedAt}
    />
  );
}
