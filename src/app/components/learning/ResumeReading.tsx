import { useState } from "react";
import { Alert } from "@/app/components/ui/alert";
import { Button } from "@/app/components/ui/button";

// Below this, the learner had barely started; opening at the top is as good.
const MIN_OFFSET = 600;

interface ResumeReadingProps {
  lessonId: string;
  offset: number;
}

export function ResumeReading({ lessonId, offset }: ResumeReadingProps) {
  const [dismissedFor, setDismissedFor] = useState<string>();
  if (offset < MIN_OFFSET || dismissedFor === lessonId) return null;

  return (
    <Alert
      variant="info"
      title="Welcome back"
      onDismiss={() => setDismissedFor(lessonId)}
      action={
        <Button
          size="sm"
          variant="neutral"
          onClick={() => {
            setDismissedFor(lessonId);
            window.scrollTo({ top: offset, behavior: "smooth" });
          }}
        >
          Resume reading
        </Button>
      }
    >
      Pick up where you left off in this lesson.
    </Alert>
  );
}
