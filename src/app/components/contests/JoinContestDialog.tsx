import { useState } from "react";
import { KeyRound } from "lucide-react";
import { InviteCodeForm } from "@/app/components/forms/InviteCodeForm";
import { Button } from "@/app/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/app/components/ui/dialog";
import { useContestInvitation } from "@/app/hooks/contests.hooks";
import { isAppError } from "@/app/lib/api/axios";
import { InvitationPreview } from "./InvitationPreview";

const lookupError = (error: unknown) =>
  isAppError(error) && error.statusCode === 404
    ? "No open contest has this code. Check it with whoever invited you."
    : isAppError(error)
      ? error.message
      : "Couldn't check the code. Try again.";

/** Joins a private contest, which stays unlisted until the learner registers with its code. */
export function JoinContestDialog() {
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState("");
  const invitation = useContestInvitation();

  const reset = () => {
    invitation.reset();
    setCode("");
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) reset();
      }}
    >
      <DialogTrigger asChild>
        <Button variant="neutral">
          <KeyRound />
          Join with an invite code
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Join a private contest</DialogTitle>
          <DialogDescription>
            Private contests aren't listed. Enter the code you were given to
            find one and register.
          </DialogDescription>
        </DialogHeader>
        {invitation.data ? (
          <InvitationPreview
            contest={invitation.data}
            code={code}
            onBack={reset}
          />
        ) : (
          <InviteCodeForm
            isPending={invitation.isPending}
            error={
              invitation.isError ? lookupError(invitation.error) : undefined
            }
            onSubmit={(value) => {
              setCode(value);
              invitation.mutate(value);
            }}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
