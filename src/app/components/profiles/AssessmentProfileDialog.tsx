import { AssessmentProfileForm } from "@/app/components/forms/profiles/AssessmentProfileForm";
import { ContentFormDialog } from "@/app/components/manage/ContentFormDialog";
import { assessmentProfileBody } from "@/app/lib/assessmentForm";
import type { AssessmentProfileFormValues } from "@/app/lib/zod-schema";

interface AssessmentProfileDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Absent when creating. */
  profile?: IAssessmentProfile;
  isPending: boolean;
  /** Receives the body of managed rules; the dialog closes once it resolves. */
  onSave: (body: AssessmentProfileBody) => Promise<unknown>;
}

export function AssessmentProfileDialog({
  open,
  onOpenChange,
  profile,
  isPending,
  onSave,
}: AssessmentProfileDialogProps) {
  const submit = (values: AssessmentProfileFormValues) =>
    onSave(assessmentProfileBody(values)).then(
      () => onOpenChange(false),
      // The request layer has already shown the backend's reason.
      () => undefined,
    );
  return (
    <ContentFormDialog
      wide
      open={open}
      onOpenChange={onOpenChange}
      title={profile ? `Edit ${profile.name}` : "New assessment profile"}
      description={
        profile
          ? "Submissions already assessed keep the version they were graded with."
          : undefined
      }
    >
      <AssessmentProfileForm
        profile={profile}
        submitLabel={profile ? "Save changes" : "Create profile"}
        isPending={isPending}
        onCancel={() => onOpenChange(false)}
        onSubmit={(values) => void submit(values)}
      />
    </ContentFormDialog>
  );
}
