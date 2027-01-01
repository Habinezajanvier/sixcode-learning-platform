import { Pencil } from "lucide-react";
import { DeleteContentButton } from "@/app/components/manage/DeleteContentButton";
import { Badge } from "@/app/components/ui/badge";
import { Button } from "@/app/components/ui/button";
import { TEST_TYPE_LABELS } from "@/app/lib/testCaseForm";

interface TestCaseItemProps {
  test: IManagedTestCase;
  busy: boolean;
  onEdit: () => void;
  onToggle: () => void;
  onDelete: () => Promise<unknown>;
}

/** One test in the list: what it is and its rules. Its data shows only in its editor. */
export function TestCaseItem({
  test,
  busy,
  onEdit,
  onToggle,
  onDelete,
}: TestCaseItemProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="min-w-0 space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-medium">{test.title}</span>
          {test.isHidden ? (
            <Badge variant="ink">Hidden</Badge>
          ) : (
            <Badge variant="outline">Visible</Badge>
          )}
          {!test.isEnabled && <Badge variant="secondary">Disabled</Badge>}
        </div>
        <p className="text-xs text-muted-foreground">
          {TEST_TYPE_LABELS[test.testType]} · weight {test.weight}
          {test.comparison && " · own comparison"}
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-1">
        <Button size="sm" variant="neutral" disabled={busy} onClick={onToggle}>
          {test.isEnabled ? "Disable" : "Enable"}
        </Button>
        <Button
          variant="ghost"
          size="icon"
          aria-label={`Edit ${test.title}`}
          onClick={onEdit}
        >
          <Pencil aria-hidden />
        </Button>
        <DeleteContentButton
          iconOnly
          name={test.title}
          title={`Delete ${test.title}?`}
          consequence="Submissions already graded keep their results."
          onConfirm={onDelete}
        />
      </div>
    </div>
  );
}
