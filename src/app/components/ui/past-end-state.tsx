import { Button } from "./button";
import { EmptyState } from "./empty-state";

/** For a list page past the last one: a stale link, or one whose last item was deleted. */
export function PastEndState({ onFirstPage }: { onFirstPage: () => void }) {
  return (
    <EmptyState
      title="Nothing on this page"
      description="The list is shorter than it was."
      action={
        <Button variant="neutral" onClick={onFirstPage}>
          Go to the first page
        </Button>
      }
    />
  );
}
