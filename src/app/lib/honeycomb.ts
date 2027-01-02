/** Pointy-topped hexagons in offset rows, like the logo's, for the hero's mouse trail. */
export interface HexCell {
  column: number;
  row: number;
}

export const HEX_RADIUS = 8;
const WIDTH = Math.sqrt(3) * HEX_RADIUS;
const ROW_HEIGHT = 1.5 * HEX_RADIUS;

const rowOffset = (row: number) => (Math.abs(row) % 2 ? WIDTH / 2 : 0);

/** The centre of a cell, in pixels from the grid's top left. */
export function hexCenter({ column, row }: HexCell) {
  return { x: column * WIDTH + rowOffset(row), y: row * ROW_HEIGHT };
}

/** The cell at a point; close to an edge it may be the neighbour, which a trail can't show. */
export function hexAt(x: number, y: number): HexCell {
  const row = Math.round(y / ROW_HEIGHT);
  return { row, column: Math.round((x - rowOffset(row)) / WIDTH) };
}

/** Every cell on the way between two points, so a fast mouse leaves no gaps. */
export function hexesBetween(
  from: { x: number; y: number },
  to: { x: number; y: number },
): HexCell[] {
  const steps = Math.max(
    1,
    Math.ceil(Math.hypot(to.x - from.x, to.y - from.y) / ROW_HEIGHT),
  );
  const cells = new Map<string, HexCell>();
  for (let i = 0; i <= steps; i++) {
    const cell = hexAt(
      from.x + ((to.x - from.x) * i) / steps,
      from.y + ((to.y - from.y) * i) / steps,
    );
    cells.set(`${cell.column}:${cell.row}`, cell);
  }
  return [...cells.values()];
}
