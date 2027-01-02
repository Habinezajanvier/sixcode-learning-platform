import { useState } from "react";
import { Button } from "@/app/components/ui/button";
import { EmptyState } from "@/app/components/ui/empty-state";
import { PastEndState } from "@/app/components/ui/past-end-state";
import { ErrorState } from "@/app/components/ui/error-state";
import { PageSkeleton } from "@/app/components/ui/page-skeleton";
import { Typography } from "@/app/components/ui/typography";

const failure = (statusCode: number): AppError => ({
  code: "INTERNAL_SERVER_ERROR",
  message: "An unexpected error occurred",
  statusCode,
});

const STATES = [
  { label: "Server error", error: failure(500) },
  { label: "Offline", error: failure(0) },
  { label: "Not found", error: failure(404) },
  { label: "Forbidden", error: failure(403) },
];

/** The three states every data-driven screen renders: loading, empty and failed. */
export function FeedbackShowcase() {
  const [active, setActive] = useState(0);

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="space-y-3">
        <Typography variant="overline">Loading — PageSkeleton</Typography>
        <div className="rounded-2xl border p-6">
          <PageSkeleton />
        </div>
      </div>

      <div className="space-y-3">
        <Typography variant="overline">Empty — EmptyState</Typography>
        <EmptyState
          title="No submissions yet"
          description="Your attempts at this exercise will appear here."
        />
        <PastEndState onFirstPage={() => {}} />
      </div>

      <div className="space-y-3 lg:col-span-2">
        <div className="flex flex-wrap items-center gap-2">
          <Typography variant="overline" className="mr-2">
            Failed — ErrorState
          </Typography>
          {STATES.map((state, index) => (
            <Button
              key={state.label}
              size="sm"
              variant={index === active ? "secondary" : "ghost"}
              aria-pressed={index === active}
              onClick={() => setActive(index)}
            >
              {state.label}
            </Button>
          ))}
        </div>
        <ErrorState
          error={STATES[active].error}
          entity="course"
          onRetry={() => undefined}
        />
      </div>
    </div>
  );
}
