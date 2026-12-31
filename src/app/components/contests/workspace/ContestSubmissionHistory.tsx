import { useEffect, useRef, useState } from "react";
import { History } from "lucide-react";
import { SubmissionAttempt } from "@/app/components/ide/SubmissionAttempt";
import { Button } from "@/app/components/ui/button";
import { EmptyState } from "@/app/components/ui/empty-state";
import { ErrorState } from "@/app/components/ui/error-state";
import { Skeleton } from "@/app/components/ui/skeleton";
import { Spinner } from "@/app/components/ui/spinner";
import { Typography } from "@/app/components/ui/typography";
import { useContestSubmissions } from "@/app/hooks/contests.hooks";
import { ContestSubmissionRow } from "./ContestSubmissionRow";

interface ContestSubmissionHistoryProps {
  contestId: string;
  contestExerciseId: string;
}

/** The learner's attempts at one contest exercise; each opens in full, as assessed. */
export function ContestSubmissionHistory({
  contestId,
  contestExerciseId,
}: ContestSubmissionHistoryProps) {
  const [inspecting, setInspecting] = useState<string | null>(null);
  const returnTo = useRef<string | null>(null);
  const list = useRef<HTMLOListElement>(null);
  const history = useContestSubmissions(contestId, contestExerciseId);

  useEffect(() => {
    if (inspecting || !returnTo.current) return;
    list.current
      ?.querySelector<HTMLElement>(`[data-submission="${returnTo.current}"]`)
      ?.focus();
    returnTo.current = null;
  }, [inspecting]);

  if (inspecting) {
    return (
      <SubmissionAttempt
        id={inspecting}
        onBack={() => {
          returnTo.current = inspecting;
          setInspecting(null);
        }}
      />
    );
  }
  if (history.isPending) return <Skeleton className="m-4 h-32" />;
  if (history.isError) {
    return (
      <ErrorState
        error={history.error}
        entity="submissions"
        onRetry={() => void history.refetch()}
        className="m-4"
      />
    );
  }
  const { entries, total } = history.data;
  if (entries.length === 0) {
    return (
      <EmptyState
        icon={History}
        title="No contest submissions yet"
        description="Each attempt you submit in this contest is listed here with the points it earned."
        className="m-4"
      />
    );
  }

  return (
    <div className="space-y-3 p-4">
      <Typography variant="caption" as="p">
        {total === 1 ? "1 attempt" : `${total} attempts`} in this contest,
        newest first. Your best one counts.
      </Typography>
      <ol
        ref={list}
        aria-label="Contest submissions"
        className="divide-y overflow-hidden rounded-xl border"
      >
        {entries.map((entry) => (
          <ContestSubmissionRow
            key={entry.id}
            entry={entry}
            onInspect={setInspecting}
          />
        ))}
      </ol>
      {history.hasNextPage && (
        <Button
          variant="neutral"
          size="sm"
          disabled={history.isFetchingNextPage}
          aria-busy={history.isFetchingNextPage}
          onClick={() => void history.fetchNextPage()}
        >
          {history.isFetchingNextPage && <Spinner decorative />}
          Show older attempts
        </Button>
      )}
    </div>
  );
}
