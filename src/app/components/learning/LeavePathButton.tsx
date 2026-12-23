import { useState } from "react";
import { Button } from "@/app/components/ui/button";
import { ConfirmDialog } from "@/app/components/ui/confirm-dialog";
import { useLeavePath } from "@/app/hooks/progress.hooks";

export function LeavePathButton({
  pathId,
  title,
}: {
  pathId: string;
  title: string;
}) {
  const [open, setOpen] = useState(false);
  const leave = useLeavePath();

  return (
    <>
      <Button variant="ghost" size="sm" onClick={() => setOpen(true)}>
        Leave path
      </Button>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title={`Leave ${title}?`}
        description="It comes off your dashboard. Lessons and exercises you've finished stay done, so you can rejoin later and pick up where you left off."
        confirmLabel="Leave path"
        variant="destructive"
        onConfirm={() => leave.mutateAsync(pathId)}
      />
    </>
  );
}
