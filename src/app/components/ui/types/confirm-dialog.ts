export interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: React.ReactNode;
  /** Defaults to "Confirm"; name the action instead ("Discard changes"). */
  confirmLabel?: string;
  cancelLabel?: string;
  /** `destructive` for actions that lose work or data. */
  variant?: "default" | "destructive";
  /**
   * Runs on confirm. Return a promise to keep the dialog open and busy until it
   * settles: it closes on success and stays open on failure, so the learner can retry.
   */
  onConfirm: () => void | Promise<unknown>;
}
