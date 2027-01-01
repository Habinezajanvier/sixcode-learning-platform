import { ArrowDown, ArrowUp } from "lucide-react";
import { Button } from "@/app/components/ui/button";
import { moveItem } from "@/app/lib/reorder";

interface OrderedListProps<T extends { id: string; position: number }> {
  items: T[];
  /** Names the list for screen readers: "Courses". */
  label: string;
  itemName: (item: T) => string;
  renderItem: (item: T) => React.ReactNode;
  /** Saves the new order; the buttons wait while it runs. */
  onReorder: (items: T[]) => void;
  isSaving: boolean;
}

/** Content in its authored order, moved one place at a time with buttons. */
export function OrderedList<T extends { id: string; position: number }>({
  items,
  label,
  itemName,
  renderItem,
  onReorder,
  isSaving,
}: OrderedListProps<T>) {
  const move = (index: number, delta: number) =>
    onReorder(moveItem(items, index, delta));

  return (
    <ol
      aria-label={label}
      aria-busy={isSaving}
      className="divide-y rounded-xl border"
    >
      {items.map((item, index) => (
        <li
          key={item.id}
          aria-label={itemName(item)}
          className="flex items-start gap-2 px-3 py-3 sm:px-4"
        >
          <span className="mt-1.5 w-6 shrink-0 text-right font-mono text-xs text-muted-foreground tabular-nums">
            {index + 1}
          </span>
          <div className="min-w-0 flex-1">{renderItem(item)}</div>
          <div className="flex shrink-0 gap-1">
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Move ${itemName(item)} up`}
              disabled={isSaving || index === 0}
              onClick={() => move(index, -1)}
            >
              <ArrowUp aria-hidden />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Move ${itemName(item)} down`}
              disabled={isSaving || index === items.length - 1}
              onClick={() => move(index, 1)}
            >
              <ArrowDown aria-hidden />
            </Button>
          </div>
        </li>
      ))}
    </ol>
  );
}
