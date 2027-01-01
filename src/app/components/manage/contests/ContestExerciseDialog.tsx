import {
  ContestExerciseForm,
  type ContestExerciseValues,
} from "@/app/components/forms/contests/ContestExerciseForm";
import { ContentFormDialog } from "../ContentFormDialog";

interface ContestExerciseDialogProps {
  /** The exercise being changed, "new" to add one, or null when closed. */
  editing: IManagedContestExercise | "new" | null;
  taken: string[];
  isPending: boolean;
  onClose: () => void;
  /** The dialog closes once this resolves. */
  onSave: (
    values: ContestExerciseValues,
    exerciseId?: string,
  ) => Promise<unknown>;
}

export function ContestExerciseDialog({
  editing,
  taken,
  isPending,
  onClose,
  onSave,
}: ContestExerciseDialogProps) {
  const current = editing === "new" ? undefined : (editing ?? undefined);
  return (
    <ContentFormDialog
      open={editing !== null}
      onOpenChange={(open) => !open && onClose()}
      title={
        current ? `Marks for ${current.exercise.title}` : "Add an exercise"
      }
    >
      <ContestExerciseForm
        current={current}
        taken={taken}
        isPending={isPending}
        onCancel={onClose}
        onSubmit={(values, exerciseId) =>
          // The request layer has already shown the backend's reason on failure.
          void onSave(values, exerciseId).then(onClose, () => undefined)
        }
      />
    </ContentFormDialog>
  );
}
