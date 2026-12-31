import { Check } from "lucide-react";
import { Spinner } from "@/app/components/ui/spinner";
import { StatusBadge } from "@/app/components/ui/status-badge";
import { Typography } from "@/app/components/ui/typography";
import { cn } from "@/app/components/ui/utils";
import {
  EXECUTION_STEPS,
  executionStage,
  executionStageView,
} from "@/app/lib/submissionExecution";

interface ExecutionProgressProps {
  submission: ISubmissionDetail;
}

/** Where the server's run of a submission stands: pending, queued, running, executed. */
export function ExecutionProgress({ submission }: ExecutionProgressProps) {
  const stage = executionStage(submission);
  const view = executionStageView(stage);
  const current = EXECUTION_STEPS.indexOf(stage);
  const active =
    stage === "pending" || stage === "queued" || stage === "running";

  return (
    <section
      aria-label="Server execution"
      className="space-y-2 rounded-lg border p-3"
    >
      <div className="flex flex-wrap items-center gap-2">
        <Typography variant="label" as="h3">
          Execution
        </Typography>
        <StatusBadge tone={view.tone} label={view.label} />
      </div>
      {current !== -1 && (
        <ol className="flex flex-wrap gap-x-4 gap-y-1">
          {EXECUTION_STEPS.map((step, index) => {
            const done = index < current || stage === "executed";
            return (
              <li
                key={step}
                aria-current={index === current ? "step" : undefined}
                className={cn(
                  "flex items-center gap-1.5 text-xs",
                  index > current ? "text-muted-foreground" : "text-foreground",
                  index === current && "font-medium",
                )}
              >
                {done ? (
                  <Check aria-hidden className="size-3.5 text-success" />
                ) : index === current ? (
                  <Spinner decorative className="size-3.5" />
                ) : (
                  <span
                    aria-hidden
                    className="size-1.5 rounded-full bg-muted-foreground"
                  />
                )}
                {executionStageView(step).label}
                {done && <span className="sr-only">(done)</span>}
              </li>
            );
          })}
        </ol>
      )}
      <Typography
        variant="small"
        as="p"
        className={cn(!active && stage !== "failed" && "text-muted-foreground")}
      >
        {view.description}
      </Typography>
    </section>
  );
}
