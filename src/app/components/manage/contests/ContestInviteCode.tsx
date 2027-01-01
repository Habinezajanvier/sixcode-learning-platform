import { useState } from "react";
import { Button } from "@/app/components/ui/button";
import { ConfirmDialog } from "@/app/components/ui/confirm-dialog";
import { Typography } from "@/app/components/ui/typography";
import { useContestMutations } from "@/app/hooks/contestManagement.hooks";

/** A private contest's invite code, which learners enter to find and join it. */
export function ContestInviteCode({ contest }: { contest: IManagedContest }) {
  const { rotateInvite } = useContestMutations();
  const [confirming, setConfirming] = useState(false);
  const finished = ["ended", "finalized", "cancelled"].includes(contest.status);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4">
      <div className="space-y-1">
        <Typography variant="label" as="h3">
          Invite code
        </Typography>
        <p className="font-mono text-lg tracking-widest">
          {contest.inviteCode ?? "Not set yet"}
        </p>
        <Typography variant="small" className="text-muted-foreground">
          Learners join this private contest with it from the contests page.
        </Typography>
      </div>
      {!finished && (
        <Button size="sm" variant="neutral" onClick={() => setConfirming(true)}>
          New invite code
        </Button>
      )}
      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title="Replace the invite code?"
        description="The current code stops working. Learners already registered stay registered."
        confirmLabel="Replace code"
        cancelLabel="Keep this code"
        onConfirm={() => rotateInvite.mutateAsync(contest.id)}
      />
    </div>
  );
}
