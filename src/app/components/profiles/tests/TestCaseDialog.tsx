import { TestCaseForm } from "@/app/components/forms/profiles/TestCaseForm";
import { ContentFormDialog } from "@/app/components/manage/ContentFormDialog";
import { testCaseBody } from "@/app/lib/testCaseForm";

interface TestCaseDialogProps {
  profile: IAssessmentProfile;
  tests: IManagedTestCase[];
  /** The test being edited, "new" to add one, or null when closed. */
  editing: IManagedTestCase | "new" | null;
  onClose: () => void;
  isPending: boolean;
  /** Receives the body; the dialog closes once it resolves. */
  onSave: (body: TestCaseBody, test?: IManagedTestCase) => Promise<unknown>;
}

export function TestCaseDialog({
  profile,
  tests,
  editing,
  onClose,
  isPending,
  onSave,
}: TestCaseDialogProps) {
  const test = editing === "new" ? undefined : (editing ?? undefined);
  return (
    <ContentFormDialog
      wide
      open={editing !== null}
      onOpenChange={(open) => !open && onClose()}
      title={test ? `Edit ${test.title}` : "Add a test case"}
      description="Tests belong to the profile and grade every exercise that uses it."
    >
      <TestCaseForm
        profile={profile}
        test={test}
        others={tests.filter((t) => t.id !== test?.id)}
        isPending={isPending}
        onCancel={onClose}
        onSubmit={(values) =>
          void onSave(testCaseBody(values, profile.assessmentType), test).then(
            onClose,
            // The request layer has already shown the backend's reason.
            () => undefined,
          )
        }
      />
    </ContentFormDialog>
  );
}
