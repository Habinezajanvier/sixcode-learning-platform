import { useState } from "react";
import { Button } from "@/app/components/ui/button";
import { FormField } from "@/app/components/ui/label";
import { Spinner } from "@/app/components/ui/spinner";
import { Textarea } from "@/app/components/ui/textarea";
import { ContentFormDialog } from "../ContentFormDialog";

interface DisqualifyDialogProps {
  /** The participant's name, or null when closed. */
  name: string | null;
  onClose: () => void;
  isPending: boolean;
  /** Receives the reason; the dialog closes once it resolves. */
  onConfirm: (reason: string) => Promise<unknown>;
}

export function DisqualifyDialog({
  name,
  onClose,
  isPending,
  onConfirm,
}: DisqualifyDialogProps) {
  const [reason, setReason] = useState("");
  const [missing, setMissing] = useState(false);
  return (
    <ContentFormDialog
      open={name !== null}
      onOpenChange={(open) => !open && onClose()}
      title={`Disqualify ${name ?? ""}?`}
      description="They leave the standings and can't submit. The learner sees the reason; you can reinstate them until results are final."
    >
      <form
        noValidate
        className="flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (!reason.trim()) return setMissing(true);
          void onConfirm(reason.trim()).then(onClose, () => undefined);
        }}
      >
        <FormField
          id="disqualify-reason"
          label="Reason"
          required
          error={missing ? "Say why, so the learner knows." : undefined}
        >
          <Textarea
            id="disqualify-reason"
            rows={3}
            maxLength={1000}
            aria-invalid={missing}
            value={reason}
            onChange={(e) => {
              setReason(e.target.value);
              setMissing(false);
            }}
          />
        </FormField>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="neutral" onClick={onClose}>
            Keep them
          </Button>
          <Button
            type="submit"
            variant="destructive"
            disabled={isPending}
            aria-busy={isPending}
          >
            {isPending && <Spinner decorative className="text-current" />}
            Disqualify
          </Button>
        </div>
      </form>
    </ContentFormDialog>
  );
}
