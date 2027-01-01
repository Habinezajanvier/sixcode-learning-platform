import { useState } from "react";
import { Trash2 } from "lucide-react";
import { Button } from "@/app/components/ui/button";
import { ConfirmDialog } from "@/app/components/ui/confirm-dialog";

interface DeleteContentButtonProps {
  /** What is deleted, for the button's accessible name: "Delete Python basics". */
  name: string;
  title: string;
  /** What else goes with it: the backend deletes everything beneath. */
  consequence: string;
  onConfirm: () => Promise<unknown>;
  iconOnly?: boolean;
}

export function DeleteContentButton({
  name,
  title,
  consequence,
  onConfirm,
  iconOnly,
}: DeleteContentButtonProps) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button
        variant={iconOnly ? "ghost" : "neutral"}
        size={iconOnly ? "icon" : "sm"}
        aria-label={`Delete ${name}`}
        onClick={() => setOpen(true)}
      >
        <Trash2 aria-hidden />
        {!iconOnly && "Delete"}
      </Button>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title={title}
        description={`${consequence} This can't be undone.`}
        confirmLabel="Delete"
        cancelLabel="Keep it"
        variant="destructive"
        onConfirm={onConfirm}
      />
    </>
  );
}
