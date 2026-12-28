import { useState } from "react";
import { Alert } from "@/app/components/ui/alert";
import { Button } from "@/app/components/ui/button";

interface DraftNoticeProps {
  /** Earlier edits were restored and are still in place. */
  restored: boolean;
  /** Edits made in another tab were brought into this one. */
  syncedFromOtherTab: boolean;
  saveFailed: boolean;
  onStartOver: () => void;
}

export function DraftNotice({
  restored,
  syncedFromOtherTab,
  saveFailed,
  onStartOver,
}: DraftNoticeProps) {
  const [dismissed, setDismissed] = useState<"restored" | "synced" | null>(
    null,
  );

  if (saveFailed) {
    return (
      <Alert
        variant="warning"
        title="Your changes aren't being saved"
        className="m-2 shrink-0"
      >
        This browser's storage is full or blocked, so leaving or reloading would
        lose your latest edits. Copy anything you want to keep.
      </Alert>
    );
  }

  if (syncedFromOtherTab && dismissed !== "synced") {
    return (
      <Alert
        variant="info"
        title="Updated from another tab"
        onDismiss={() => setDismissed("synced")}
        className="m-2 shrink-0 py-2.5"
      >
        This exercise is open in another tab too. Edits there show up here, so
        neither tab overwrites the other.
      </Alert>
    );
  }

  if (!restored || dismissed) return null;

  return (
    <Alert
      variant="info"
      title="Picked up where you left off"
      onDismiss={() => setDismissed("restored")}
      action={
        <Button variant="neutral" size="sm" onClick={onStartOver}>
          Start over
        </Button>
      }
      className="m-2 shrink-0 py-2.5"
    >
      Your earlier edits to this exercise were restored from this browser.
    </Alert>
  );
}
