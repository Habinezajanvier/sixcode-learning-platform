import { useState } from "react";
import { useNavigate } from "react-router";
import { ContestForm } from "@/app/components/forms/contests/ContestForm";
import { ConfirmDialog } from "@/app/components/ui/confirm-dialog";
import { useNotification } from "@/app/context/notificationContext";
import { useContestMutations } from "@/app/hooks/contestManagement.hooks";
import { useAllLearningPaths } from "@/app/hooks/learning.hooks";
import { contestBody } from "@/app/lib/contestForm";
import { learnPaths } from "@/app/lib/learning";

/** The contest's settings form; read-only past the draft stage. */
export function ContestSettings({ contest }: { contest: IManagedContest }) {
  const paths = useAllLearningPaths();
  const { update } = useContestMutations();
  const { notify } = useNotification();
  const navigate = useNavigate();
  const [discarding, setDiscarding] = useState(false);
  const back = () => navigate(learnPaths.manageContests());

  return (
    <>
      <ContestForm
        // Starts again from what the backend saved.
        key={contest.updatedAt}
        contest={contest}
        paths={paths.data ?? []}
        readOnly={contest.status !== "draft"}
        submitLabel="Save changes"
        isPending={update.isPending}
        onCancel={(dirty) => (dirty ? setDiscarding(true) : back())}
        onSubmit={(values) =>
          update.mutate(
            { id: contest.id, body: contestBody(values) },
            { onSuccess: () => notify("Contest saved", "success") },
          )
        }
      />
      <ConfirmDialog
        open={discarding}
        onOpenChange={setDiscarding}
        title="Discard your changes?"
        description="What you changed since the last save is lost."
        confirmLabel="Discard changes"
        cancelLabel="Keep editing"
        variant="destructive"
        onConfirm={back}
      />
    </>
  );
}
