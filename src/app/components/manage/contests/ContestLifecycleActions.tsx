import { useState } from "react";
import { useNavigate } from "react-router";
import { Button } from "@/app/components/ui/button";
import { ConfirmDialog } from "@/app/components/ui/confirm-dialog";
import { Spinner } from "@/app/components/ui/spinner";
import { useContestMutations } from "@/app/hooks/contestManagement.hooks";
import { contestActions } from "@/app/lib/contestForm";
import { learnPaths } from "@/app/lib/learning";
import { DeleteContentButton } from "../DeleteContentButton";
import { CancelContestDialog } from "./CancelContestDialog";

/** The lifecycle moves the contest's status allows; the backend decides whether each succeeds. */
export function ContestLifecycleActions({
  contest,
}: {
  contest: IManagedContest;
}) {
  const { publish, unpublish, cancel, remove } = useContestMutations();
  const [dialog, setDialog] = useState<"unpublish" | "cancel" | null>(null);
  const navigate = useNavigate();
  const actions = contestActions(contest.status);

  return (
    <>
      {actions.includes("publish") && (
        <Button
          size="sm"
          variant="ink"
          disabled={publish.isPending}
          aria-busy={publish.isPending}
          onClick={() => publish.mutate(contest.id)}
        >
          {publish.isPending && <Spinner decorative className="text-current" />}
          Publish
        </Button>
      )}
      {actions.includes("unpublish") && (
        <Button
          size="sm"
          variant="neutral"
          onClick={() => setDialog("unpublish")}
        >
          Unpublish
        </Button>
      )}
      {actions.includes("cancel") && (
        <Button size="sm" variant="neutral" onClick={() => setDialog("cancel")}>
          Cancel contest
        </Button>
      )}
      {actions.includes("delete") && (
        <DeleteContentButton
          name={contest.title}
          title={`Delete ${contest.title}?`}
          consequence="Its exercises are removed from it; the exercises themselves are kept."
          onConfirm={() =>
            remove
              .mutateAsync(contest.id)
              .then(() => navigate(learnPaths.manageContests()))
          }
        />
      )}
      <ConfirmDialog
        open={dialog === "unpublish"}
        onOpenChange={(open) => !open && setDialog(null)}
        title="Unpublish this contest?"
        description="It goes back to a draft that learners can't see. This is only possible before it starts and while nobody is registered."
        confirmLabel="Unpublish"
        cancelLabel="Keep it published"
        onConfirm={() => unpublish.mutateAsync(contest.id)}
      />
      <CancelContestDialog
        open={dialog === "cancel"}
        onOpenChange={(open) => !open && setDialog(null)}
        isPending={cancel.isPending}
        onConfirm={(reason) => cancel.mutateAsync({ id: contest.id, reason })}
      />
    </>
  );
}
