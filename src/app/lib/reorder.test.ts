import { describe, expect, it } from "vitest";
import { moveItem, positionUpdates } from "./reorder";

const item = (id: string, position: number) => ({ id, position });

describe("moveItem", () => {
  it("moves an item one place either way, and no further than the ends", () => {
    const list = ["a", "b", "c"];
    expect(moveItem(list, 0, 1)).toEqual(["b", "a", "c"]);
    expect(moveItem(list, 2, -1)).toEqual(["a", "c", "b"]);
    expect(moveItem(list, 0, -1)).toBe(list);
    expect(moveItem(list, 2, 1)).toBe(list);
  });
});

describe("positionUpdates", () => {
  it("renumbers only the items out of place", () => {
    expect(positionUpdates([item("b", 1), item("a", 0), item("c", 2)])).toEqual(
      [
        { id: "b", position: 0 },
        { id: "a", position: 1 },
      ],
    );
  });

  it("untangles tied and sparse positions", () => {
    expect(positionUpdates([item("a", 0), item("b", 0), item("c", 7)])).toEqual(
      [
        { id: "b", position: 1 },
        { id: "c", position: 2 },
      ],
    );
  });
});
