interface Positioned {
  id: string;
  position: number;
}

/** The list with one item moved by `delta` places, or the same list when it can't move. */
export function moveItem<T>(items: T[], index: number, delta: number): T[] {
  const target = index + delta;
  if (target < 0 || target >= items.length || delta === 0) return items;
  const next = [...items];
  const [item] = next.splice(index, 1);
  next.splice(target, 0, item);
  return next;
}

/**
 * The position each item needs for the list to read in this order: 0, 1, 2… The backend
 * doesn't shift siblings, and ties fall back to creation order, so every item out of
 * place is renumbered — only those.
 */
export function positionUpdates(items: Positioned[]) {
  return items.flatMap((item, position) =>
    item.position === position ? [] : [{ id: item.id, position }],
  );
}
