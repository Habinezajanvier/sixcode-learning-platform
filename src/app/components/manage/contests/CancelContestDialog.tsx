import { useState } from "react";
import { Button } from "@/app/components/ui/button";
import { FormField } from "@/app/components/ui/label";
import { Spinner } from "@/app/components/ui/spinner";
import { Textarea } from "@/app/components/ui/textarea";
import { ContentFormDialog } from "../ContentFormDialog";

interface CancelContestDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isPending: boolean;
  /** Receives the reason; the dialog closes once it resolves. */
  onConfirm: (reason: string) => Promise<unknown>;
}

export function CancelContestDialog({
  open,
  onOpenChange,
  isPending,
  onConfirm,
}: CancelContestDialogProps) {
  const [reason, setReason] = useState("");
  return (
    <ContentFormDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Cancel this contest?"
      description="Registered learners see it as cancelled. It can't be reopened, only deleted."
    >
      <form
        className="flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          void onConfirm(reason.trim()).then(
            () => onOpenChange(false),
            () => undefined,
          );
        }}
      >
        <FormField
          id="cancel-reason"
          label="Reason"
          optional
          hint="Kept in the contest's history."
        >
          <Textarea
            id="cancel-reason"
            rows={3}
            maxLength={1000}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
        </FormField>
        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="neutral"
            onClick={() => onOpenChange(false)}
          >
            Keep it
          </Button>
          <Button
            type="submit"
            variant="destructive"
            disabled={isPending}
            aria-busy={isPending}
          >
            {isPending && <Spinner decorative className="text-current" />}
            Cancel contest
          </Button>
        </div>
      </form>
    </ContentFormDialog>
  );
}
