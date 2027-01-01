import { useState } from "react";
import { Plus } from "lucide-react";
import { OrderedList } from "@/app/components/manage/OrderedList";
import { Button } from "@/app/components/ui/button";
import { ErrorState } from "@/app/components/ui/error-state";
import { Skeleton } from "@/app/components/ui/skeleton";
import { Typography } from "@/app/components/ui/typography";
import { useTestCaseMutations, useTestCases } from "@/app/hooks/profiles.hooks";
import { TestCaseDialog } from "./TestCaseDialog";
import { TestCaseItem } from "./TestCaseItem";

/** A profile's test cases in the order they run, with their rules for learners. */
export function TestCaseList({ profile }: { profile: IAssessmentProfile }) {
  const tests = useTestCases(profile.id);
  const { create, update, remove, reorder } = useTestCaseMutations(profile.id);
  const [editing, setEditing] = useState<IManagedTestCase | "new" | null>(null);

  if (tests.error) {
    return (
      <ErrorState
        error={tests.error}
        entity="test cases"
        onRetry={() => void tests.refetch()}
      />
    );
  }
  if (!tests.data) return <Skeleton className="h-32 rounded-xl" />;
  const list = tests.data;
  const enabled = list.filter((t) => t.isEnabled).length;
  const hidden = list.filter((t) => t.isHidden).length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Typography variant="small" className="text-muted-foreground">
          {enabled} enabled of at most {profile.maxTestCases} · {hidden} hidden.
          Learners see visible tests' inputs and expected results; hidden ones
          only as a verdict.
        </Typography>
        <Button variant="neutral" size="sm" onClick={() => setEditing("new")}>
          <Plus aria-hidden />
          Add test case
        </Button>
      </div>
      {list.length === 0 ? (
        <Typography variant="small" className="text-muted-foreground">
          No test cases yet. Submissions graded by this profile have nothing to
          pass until you add one.
        </Typography>
      ) : (
        <OrderedList
          label="Test cases"
          items={list}
          itemName={(t) => t.title}
          isSaving={reorder.isPending}
          onReorder={(items) => reorder.mutate(items.map((t) => t.id))}
          renderItem={(test) => (
            <TestCaseItem
              test={test}
              busy={update.isPending}
              onEdit={() => setEditing(test)}
              onToggle={() =>
                update.mutate({
                  id: test.id,
                  body: { isEnabled: !test.isEnabled },
                })
              }
              onDelete={() => remove.mutateAsync(test.id)}
            />
          )}
        />
      )}
      <TestCaseDialog
        profile={profile}
        tests={list}
        editing={editing}
        onClose={() => setEditing(null)}
        isPending={create.isPending || update.isPending}
        onSave={(body, test) =>
          test
            ? update.mutateAsync({ id: test.id, body })
            : create.mutateAsync({ ...body, position: list.length })
        }
      />
    </div>
  );
}
