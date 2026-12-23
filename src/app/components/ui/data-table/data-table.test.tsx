import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { DataTable } from "./data-table";
import type { ColumnDef } from "./types";

interface Row {
  name: string;
}

const columns: ColumnDef<Row>[] = [
  { id: "name", header: "Name", accessorKey: "name" },
];

describe("DataTable", () => {
  it("clears the selection when new rows arrive", async () => {
    const onSelectionChange = vi.fn();
    const { rerender } = render(
      <DataTable
        columns={columns}
        data={[{ name: "Ada" }, { name: "Linus" }]}
        selectable
        onSelectionChange={onSelectionChange}
      />,
    );

    // Grid and card layouts both render; CSS picks one, so each control exists twice.
    const firstRow = () => screen.getAllByLabelText("Select row 1");
    await userEvent.click(firstRow()[0]);
    firstRow().forEach((box) => expect(box).toBeChecked());

    rerender(
      <DataTable
        columns={columns}
        data={[{ name: "Grace" }, { name: "Barbara" }]}
        selectable
        onSelectionChange={onSelectionChange}
      />,
    );

    firstRow().forEach((box) => expect(box).not.toBeChecked());
  });

  it("renders the empty state with no rows", () => {
    render(
      <DataTable columns={columns} data={[]} emptyTitle="No learners yet" />,
    );
    expect(screen.getByText("No learners yet")).toBeInTheDocument();
  });
});
