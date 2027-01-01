import { useState } from "react";
import { useNavigate } from "react-router";
import { ContestForm } from "@/app/components/forms/contests/ContestForm";
import { Alert } from "@/app/components/ui/alert";
import { ConfirmDialog } from "@/app/components/ui/confirm-dialog";
import { Section } from "@/app/components/ui/section";
import { StatusBadge } from "@/app/components/ui/status-badge";
import { useNotification } from "@/app/context/notificationContext";
import { useContestMutations } from "@/app/hooks/contestManagement.hooks";
import { useLearningPaths } from "@/app/hooks/learning.hooks";
import { contestStatus } from "@/app/lib/contest";
import { contestBody, contestReadiness } from "@/app/lib/contestForm";
import { learnPaths } from "@/app/lib/learning";
import { ContentHeader } from "../ContentHeader";
import { ContestExercises } from "./ContestExercises";
import { ContestInviteCode } from "./ContestInviteCode";
import { ContestLifecycleActions } from "./ContestLifecycleActions";

/** A contest's settings, exercises and lifecycle; only drafts can be changed. */
export function ContestEditor({ contest }: { contest: IManagedContest }) {
  const draft = contest.status === "draft";
  const paths = useLearningPaths({
    limit: 100,
    orderBy: "title",
    orderType: "asc",
  });
  const { update } = useContestMutations();
  const { notify } = useNotification();
  const navigate = useNavigate();
  const [discarding, setDiscarding] = useState(false);
  const back = () => navigate(learnPaths.manageContests());
  const issues = draft ? contestReadiness(contest) : [];

  return (
    <div className="space-y-8">
      <ContentHeader
        crumbs={[
          { label: "Contests", to: learnPaths.manageContests() },
          { label: contest.title },
        ]}
        title={contest.title}
        badges={<StatusBadge {...contestStatus(contest.status)} />}
        learnerUrl={draft ? undefined : learnPaths.contest(contest.id)}
        actions={<ContestLifecycleActions contest={contest} />}
      />
      {draft ? (
        issues.length > 0 && (
          <Alert variant="warning" title="Not ready to publish">
            <ul className="list-disc space-y-1 pl-4">
              {issues.map((issue) => (
                <li key={issue}>{issue}</li>
              ))}
            </ul>
          </Alert>
        )
      ) : (
        <Alert variant="info">
          Only draft contests can be changed. A published contest can be
          unpublished before it starts, while nobody is registered.
        </Alert>
      )}
      {contest.visibility === "private" && (
        <ContestInviteCode contest={contest} />
      )}
      <Section
        title="Exercises"
        description="Learners see them once the contest starts, in this order."
      >
        <ContestExercises contest={contest} />
      </Section>
      <Section title="Settings">
        <ContestForm
          // Starts again from what the backend saved.
          key={contest.updatedAt}
          contest={contest}
          paths={paths.data?.data ?? []}
          readOnly={!draft}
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
      </Section>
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
    </div>
  );
}
