import { useParams } from "react-router";
import { ContestEditor } from "@/app/components/manage/contests/ContestEditor";
import { NewContest } from "@/app/components/manage/contests/NewContest";
import { ErrorState } from "@/app/components/ui/error-state";
import { PageSkeleton } from "@/app/components/ui/page-skeleton";
import { useManagedContest } from "@/app/hooks/contestManagement.hooks";
import { isUuid, notFound } from "@/app/lib/ids";

/** Writes a new contest (`contests/new`) or manages one. */
export function ManageContest() {
  const { contestId } = useParams();
  const contest = useManagedContest(contestId);

  if (!contestId) return <NewContest />;
  const error = isUuid(contestId) ? contest.error : notFound("Contest");
  if (error) {
    return (
      <ErrorState
        error={error}
        entity="contest"
        onRetry={() => void contest.refetch()}
      />
    );
  }
  if (!contest.data) return <PageSkeleton />;
  return <ContestEditor key={contest.data.id} contest={contest.data} />;
}
