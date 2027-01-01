import { Button } from "@/app/components/ui/button";
import { Spinner } from "@/app/components/ui/spinner";

interface FormActionsProps {
  submitLabel: string;
  isPending: boolean;
  onCancel?: () => void;
}

/** A content form's save button, busy while the request runs, and its cancel. */
export function FormActions({
  submitLabel,
  isPending,
  onCancel,
}: FormActionsProps) {
  return (
    <div className="flex justify-end gap-2">
      {onCancel && (
        <Button type="button" variant="neutral" onClick={onCancel}>
          Cancel
        </Button>
      )}
      <Button
        type="submit"
        variant="ink"
        disabled={isPending}
        aria-busy={isPending}
      >
        {isPending && <Spinner decorative className="text-current" />}
        {submitLabel}
      </Button>
    </div>
  );
}
