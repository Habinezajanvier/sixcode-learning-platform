import { Alert } from "@/app/components/ui/alert";
import type { ResultsStage } from "@/app/lib/contestResults";

/** Whether the results shown can still change, as the contest's status says. */
export function ResultsStatus({ stage }: { stage: ResultsStage }) {
  return stage === "final" ? (
    <Alert variant="success" title="Final results">
      Every submission has been scored. These rankings and scores won't change.
    </Alert>
  ) : (
    <Alert variant="info" title="Provisional results">
      The last submissions are still being scored, so rankings can change. Final
      results follow automatically.
    </Alert>
  );
}
