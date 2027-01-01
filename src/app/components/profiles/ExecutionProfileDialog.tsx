import { ExecutionProfileForm } from "@/app/components/forms/profiles/ExecutionProfileForm";
import { ContentFormDialog } from "@/app/components/manage/ContentFormDialog";
import { executionProfileBody } from "@/app/lib/executionProfile";
import type { ExecutionProfileFormValues } from "@/app/lib/zod-schema";

interface ExecutionProfileDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Absent when creating. */
  profile?: IExecutionProfile;
  isPending: boolean;
  /** Receives the body of managed fields; the dialog closes once it resolves. */
  onSave: (body: ExecutionProfileBody) => Promise<unknown>;
}

export function ExecutionProfileDialog({
  open,
  onOpenChange,
  profile,
  isPending,
  onSave,
}: ExecutionProfileDialogProps) {
  const submit = (values: ExecutionProfileFormValues) =>
    onSave(executionProfileBody(values)).then(
      () => onOpenChange(false),
      // The request layer has already shown the backend's reason.
      () => undefined,
    );
  return (
    <ContentFormDialog
      wide
      open={open}
      onOpenChange={onOpenChange}
      title={profile ? `Edit ${profile.name}` : "New execution profile"}
      description="Commands, environment variables, sandbox rules and network access are managed on the server and can't be changed here."
    >
      <ExecutionProfileForm
        profile={profile}
        submitLabel={profile ? "Save changes" : "Create profile"}
        isPending={isPending}
        onCancel={() => onOpenChange(false)}
        onSubmit={(values) => void submit(values)}
      />
    </ContentFormDialog>
  );
}
