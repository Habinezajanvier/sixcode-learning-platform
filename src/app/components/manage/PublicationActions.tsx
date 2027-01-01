import { Button } from "@/app/components/ui/button";
import { Spinner } from "@/app/components/ui/spinner";
import { publicationActions } from "@/app/lib/content";

interface PublicationActionsProps {
  status: PublicationStatus;
  /** The status being saved, while it is. */
  pending: PublicationStatus | null;
  onChange: (status: PublicationStatus) => void;
}

/** One-click status changes: publish a draft, unpublish or archive, restore. */
export function PublicationActions({
  status,
  pending,
  onChange,
}: PublicationActionsProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {publicationActions(status).map(({ to, label }) => (
        <Button
          key={to}
          size="sm"
          variant={to === "published" ? "ink" : "neutral"}
          disabled={!!pending}
          aria-busy={pending === to}
          onClick={() => onChange(to)}
        >
          {pending === to && <Spinner decorative className="text-current" />}
          {label}
        </Button>
      ))}
    </div>
  );
}
