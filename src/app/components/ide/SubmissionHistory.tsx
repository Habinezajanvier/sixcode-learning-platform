import { useEffect, useRef, useState } from "react";
import { History } from "lucide-react";
import { Button } from "@/app/components/ui/button";
import { EmptyState } from "@/app/components/ui/empty-state";
import { ErrorState } from "@/app/components/ui/error-state";
import { Skeleton } from "@/app/components/ui/skeleton";
import { Spinner } from "@/app/components/ui/spinner";
import { Typography } from "@/app/components/ui/typography";
import { useExerciseSubmissions } from "@/app/hooks/submissions.hooks";
import { SubmissionAttempt } from "./SubmissionAttempt";
import { SubmissionRow } from "./SubmissionRow";

export function SubmissionHistory({ exerciseId }: { exerciseId: string }) {
  const [inspecting, setInspecting] = useState<string | null>(null);
  const returnTo = useRef<string | null>(null);
  const list = useRef<HTMLOListElement>(null);
  const {
    data,
    error,
    isPending,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useExerciseSubmissions(exerciseId);

  useEffect(() => {
    if (inspecting || !returnTo.current) return;
    // Back from an attempt: focus returns to the row that opened it.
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

  if (isPending) {
    return (
      <div
        className="space-y-2 p-4"
        aria-busy="true"
        aria-label="Loading submissions"
      >
        {[0, 1, 2].map((row) => (
          <Skeleton key={row} className="h-14" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <ErrorState
        error={error}
        entity="submissions"
        onRetry={refetch}
        className="m-4"
      />
    );
  }

  const { submissions, total } = data;
  if (!submissions.length) {
    return (
      <EmptyState
        icon={History}
        title="No submissions yet"
        description="Every attempt you submit is listed here with its status and marks. Earlier attempts are never replaced."
        className="m-4"
      />
    );
  }

  return (
    <div className="space-y-3 p-4">
      <Typography variant="caption" as="p">
        {total === 1 ? "1 attempt" : `${total} attempts`}, newest first. Open
        one to see how it ran and was assessed.
      </Typography>
      <ol
        ref={list}
        aria-label="Submissions"
        className="divide-y overflow-hidden rounded-xl border"
      >
        {submissions.map((submission) => (
          <SubmissionRow
            key={submission.id}
            submission={submission}
            onInspect={setInspecting}
          />
        ))}
      </ol>
      {hasNextPage && (
        <Button
          variant="neutral"
          size="sm"
          disabled={isFetchingNextPage}
          aria-busy={isFetchingNextPage}
          onClick={() => void fetchNextPage()}
        >
          {isFetchingNextPage && <Spinner decorative />}
          Show older attempts
        </Button>
      )}
    </div>
  );
}
