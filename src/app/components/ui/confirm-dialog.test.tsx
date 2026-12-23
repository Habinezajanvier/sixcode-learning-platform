import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { ConfirmDialog } from "./confirm-dialog";

function Harness({ onConfirm }: { onConfirm: () => void | Promise<unknown> }) {
  const [open, setOpen] = useState(true);
  return (
    <>
      <p>{open ? "open" : "closed"}</p>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title="Discard changes?"
        description="This can't be undone."
        confirmLabel="Discard"
        variant="destructive"
        onConfirm={onConfirm}
      />
    </>
  );
}

describe("ConfirmDialog", () => {
  it("is an alert dialog named by its title, opening with focus on Cancel", async () => {
    render(<Harness onConfirm={vi.fn()} />);

    const dialog = await screen.findByRole("alertdialog", {
      name: "Discard changes?",
    });
    expect(dialog).toHaveAccessibleDescription("This can't be undone.");
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Cancel" })).toHaveFocus(),
    );
  });

  it("closes on Cancel without confirming", async () => {
    const onConfirm = vi.fn();
    render(<Harness onConfirm={onConfirm} />);

    await userEvent.click(
      await screen.findByRole("button", { name: "Cancel" }),
    );

    expect(onConfirm).not.toHaveBeenCalled();
    expect(screen.getByText("closed")).toBeInTheDocument();
  });

  it("closes on Escape", async () => {
    render(<Harness onConfirm={vi.fn()} />);
    await screen.findByRole("alertdialog");

    await userEvent.keyboard("{Escape}");

    expect(screen.getByText("closed")).toBeInTheDocument();
  });

  it("confirms and closes for a synchronous action", async () => {
    const onConfirm = vi.fn();
    render(<Harness onConfirm={onConfirm} />);

    await userEvent.click(
      await screen.findByRole("button", { name: "Discard" }),
    );

    expect(onConfirm).toHaveBeenCalledOnce();
    expect(screen.getByText("closed")).toBeInTheDocument();
  });

  it("stays open and busy until an async action succeeds", async () => {
    let finish!: () => void;
    const action = new Promise<void>((resolve) => (finish = resolve));
    render(<Harness onConfirm={() => action} />);

    await userEvent.click(
      await screen.findByRole("button", { name: "Discard" }),
    );

    expect(screen.getByText("open")).toBeInTheDocument();
    const discard = screen.getByRole("button", { name: "Discard" });
    expect(discard).toBeDisabled();
    expect(discard).toHaveAttribute("aria-busy", "true");
    expect(screen.getByRole("button", { name: "Cancel" })).toBeDisabled();

    finish();
    await waitFor(() => expect(screen.getByText("closed")).toBeInTheDocument());
  });

  it("stays open for a retry when an async action fails", async () => {
    const onConfirm = vi
      .fn()
      .mockRejectedValue({ code: "X", message: "No", statusCode: 500 });
    render(<Harness onConfirm={onConfirm} />);

    await userEvent.click(
      await screen.findByRole("button", { name: "Discard" }),
    );

    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Discard" })).toBeEnabled(),
    );
    expect(screen.getByText("open")).toBeInTheDocument();
  });
});
