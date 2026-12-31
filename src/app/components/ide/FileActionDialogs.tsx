import { ConfirmDialog } from "@/app/components/ui/confirm-dialog";
import { isLearnerFile } from "@/app/lib/workspaceFiles";
import { FileNameDialog } from "./FileNameDialog";

/** A change to the workspace's files the learner asked for, awaiting its dialog. */
export type FileAction =
  | { kind: "create" }
  | { kind: "rename"; file: IExerciseFile }
  | { kind: "delete"; file: IExerciseFile };

interface FileActionDialogsProps {
  action: FileAction | null;
  onClose: () => void;
  files: IExerciseFile[];
  onCreate: (path: string) => void;
  onRename: (from: string, to: string) => void;
  onDelete: (path: string) => void;
}

export function FileActionDialogs({
  action,
  onClose,
  files,
  onCreate,
  onRename,
  onDelete,
}: FileActionDialogsProps) {
  const paths = files.map((f) => f.filePath);
  const onOpenChange = (open: boolean) => {
    if (!open) onClose();
  };
  const finish = (change: () => void) => {
    change();
    onClose();
  };

  return (
    <>
      <FileNameDialog
        open={action?.kind === "create"}
        onOpenChange={onOpenChange}
        title="New file"
        submitLabel="Create file"
        existing={paths}
        onSubmit={(path) => finish(() => onCreate(path))}
      />
      {action?.kind === "rename" && (
        <FileNameDialog
          open
          onOpenChange={onOpenChange}
          title={`Rename ${action.file.filePath}`}
          submitLabel="Rename"
          defaultPath={action.file.filePath}
          existing={paths.filter((path) => path !== action.file.filePath)}
          onSubmit={(path) =>
            finish(() => onRename(action.file.filePath, path))
          }
        />
      )}
      <ConfirmDialog
        open={action?.kind === "delete"}
        onOpenChange={onOpenChange}
        title={
          action?.kind === "delete"
            ? `Delete ${action.file.filePath}?`
            : "Delete file?"
        }
        description={
          action?.kind === "delete" && isLearnerFile(action.file)
            ? "Its code is removed from your workspace. This can't be undone."
            : "Its code is removed from your workspace. Restoring the starter code brings back the original file, without your changes."
        }
        confirmLabel="Delete file"
        variant="destructive"
        onConfirm={() => {
          if (action?.kind === "delete") onDelete(action.file.filePath);
        }}
      />
    </>
  );
}
