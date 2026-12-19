import { useState } from "react";
import { Alert } from "@/app/components/ui/alert";
import { Button } from "@/app/components/ui/button";

export function AlertShowcase() {
  const [dismissed, setDismissed] = useState(false);

  return (
    <div className="grid gap-3 lg:grid-cols-2">
      <Alert variant="info" title="New track available">
        The DevOps track is now open for enrollment.
      </Alert>
      <Alert variant="success" title="Lesson completed">
        You finished “Intro to React”. Keep the streak going!
      </Alert>
      <Alert
        variant="warning"
        title="Assignment due soon"
        action={
          <Button size="sm" variant="neutral">
            Open
          </Button>
        }
      >
        Your project review is due in 2 days.
      </Alert>
      <Alert variant="error" title="Submission failed">
        We couldn&apos;t upload your project. Check the file and try again.
      </Alert>
      {dismissed ? (
        <Button
          variant="link"
          className="justify-self-start px-0"
          onClick={() => setDismissed(false)}
        >
          Show dismissible alert
        </Button>
      ) : (
        <Alert onDismiss={() => setDismissed(true)}>
          A message without a title that the user can dismiss.
        </Alert>
      )}
    </div>
  );
}
