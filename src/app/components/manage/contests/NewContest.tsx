import { useState } from "react";
import { useNavigate } from "react-router";
import { ContestForm } from "@/app/components/forms/contests/ContestForm";
import { ConfirmDialog } from "@/app/components/ui/confirm-dialog";
import { Separator } from "@/app/components/ui/separator";
import { useContestMutations } from "@/app/hooks/contestManagement.hooks";
import { useAllLearningPaths } from "@/app/hooks/learning.hooks";
import { contestBody } from "@/app/lib/contestForm";
import { learnPaths } from "@/app/lib/learning";
import { ContentHeader } from "../ContentHeader";

/** Writes a new contest as a draft; exercises are added in its editor. */
export function NewContest() {
  const paths = useAllLearningPaths();
  const { create } = useContestMutations();
  const navigate = useNavigate();
  const [discarding, setDiscarding] = useState(false);
  const back = () => navigate(learnPaths.manageContests());

  return (
    <div className="space-y-8">
      <ContentHeader
        crumbs={[
          { label: "Contests", to: learnPaths.manageContests() },
          { label: "New contest" },
        ]}
        title="New contest"
        description="It's saved as a draft. Add its exercises, then publish it."
        actions={null}
      />
      <Separator />
      <ContestForm
        paths={paths.data ?? []}
        submitLabel="Create contest"
        isPending={create.isPending}
        onCancel={(dirty) => (dirty ? setDiscarding(true) : back())}
        onSubmit={(values) =>
          create.mutate(contestBody(values), {
            onSuccess: (res) =>
              navigate(learnPaths.manageContest(res.data.id), {
                replace: true,
              }),
          })
        }
      />
      <ConfirmDialog
        open={discarding}
        onOpenChange={setDiscarding}
        title="Discard this contest?"
        description="What you wrote is lost."
        confirmLabel="Discard"
        cancelLabel="Keep editing"
        variant="destructive"
        onConfirm={back}
      />
    </div>
  );
}
