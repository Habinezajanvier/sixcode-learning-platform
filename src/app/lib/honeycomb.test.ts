import { describe, expect, it } from "vitest";
import { hexAt, hexCenter, hexesBetween } from "./honeycomb";

describe("honeycomb", () => {
  it.each([
    { column: 0, row: 0 },
    { column: 4, row: 3 },
    { column: 7, row: 10 },
  ])("finds the cell at its own centre: %o", (cell) => {
    const { x, y } = hexCenter(cell);
    expect(hexAt(x, y)).toEqual(cell);
  });

  it("covers a fast move without gaps or repeats", () => {
    const cells = hexesBetween({ x: 0, y: 0 }, { x: 0, y: 240 });
    expect(cells.map((cell) => cell.row)).toEqual(
      Array.from({ length: 21 }, (_, row) => row),
    );
  });

  it("is one cell for a mouse that has barely moved", () => {
    expect(hexesBetween({ x: 1, y: 1 }, { x: 2, y: 1 })).toHaveLength(1);
  });
});
