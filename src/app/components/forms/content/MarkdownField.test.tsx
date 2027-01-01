import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useForm, useWatch } from "react-hook-form";
import { describe, expect, it } from "vitest";
import { MarkdownField } from "./MarkdownField";

function Form() {
  const { register, control } = useForm({ defaultValues: { body: "" } });
  const body = useWatch({ control, name: "body" });
  return (
    <MarkdownField
      id="body"
      label="Body"
      value={body}
      registration={register("body")}
    />
  );
}

describe("MarkdownField", () => {
  it("formats the selection, and the form and preview get the result", async () => {
    const user = userEvent.setup();
    render(<Form />);
    const field = screen.getByLabelText<HTMLTextAreaElement>("Body");
    await user.type(field, "Rules");
    field.setSelectionRange(0, 5);
    await user.click(screen.getByRole("button", { name: "Bold" }));
    expect(field).toHaveValue("**Rules**");
    expect(field).toHaveFocus();

    await user.click(screen.getByRole("tab", { name: "Preview" }));
    expect(screen.getByText("Rules").tagName).toBe("STRONG");
    expect(screen.queryByRole("toolbar")).not.toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: "Write" }));
    expect(screen.getByLabelText("Body")).toHaveValue("**Rules**");
  });

  it("is one tab stop, with arrow keys between the buttons", async () => {
    const user = userEvent.setup();
    render(<Form />);
    screen.getByRole("button", { name: "Heading" }).focus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("button", { name: "Bold" })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole("button", { name: "Bold" })).not.toHaveFocus();
    expect(screen.getByRole("button", { name: "Italic" })).not.toHaveFocus();
  });
});
