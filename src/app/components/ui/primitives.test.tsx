import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { renderWithRouter } from "@/test/render";
import { Breadcrumbs } from "./breadcrumbs";
import { Checkbox } from "./checkbox";
import { Select } from "./select";
import { Spinner } from "./spinner";
import { StatusBadge } from "./status-badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./tabs";
import { Textarea } from "./textarea";

describe("Tabs", () => {
  it("moves between tabs with the arrow keys and shows the matching panel", async () => {
    render(
      <Tabs defaultValue="a">
        <TabsList aria-label="Sections">
          <TabsTrigger value="a">Instructions</TabsTrigger>
          <TabsTrigger value="b">Results</TabsTrigger>
        </TabsList>
        <TabsContent value="a">Read me</TabsContent>
        <TabsContent value="b">Scores</TabsContent>
      </Tabs>,
    );

    expect(screen.getByRole("tabpanel")).toHaveTextContent("Read me");

    await userEvent.click(screen.getByRole("tab", { name: "Instructions" }));
    await userEvent.keyboard("{ArrowRight}");

    expect(screen.getByRole("tab", { name: "Results" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Scores");
  });
});

describe("Breadcrumbs", () => {
  it("renders valid list markup with the current page marked", async () => {
    renderWithRouter(
      <Breadcrumbs
        items={[
          { label: "Learning paths", to: "/learn" },
          { label: "Basics", to: "/learn/paths/1" },
          { label: "Basics" },
        ]}
      />,
    );

    const list = await screen.findByRole("list");
    expect([...list.children].every((child) => child.tagName === "LI")).toBe(
      true,
    );
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
    expect(
      screen.getByRole("link", { name: "Learning paths" }),
    ).toHaveAttribute("href", "/learn");
    expect(screen.getByText("Basics", { selector: "span" })).toHaveAttribute(
      "aria-current",
      "page",
    );
  });
});

describe("form controls", () => {
  it("toggles a checkbox from its label and links its description", async () => {
    render(
      <Checkbox
        label="Hidden test case"
        description="Learners never see it."
      />,
    );

    const box = screen.getByRole("checkbox", { name: "Hidden test case" });
    await userEvent.click(screen.getByText("Hidden test case"));

    expect(box).toBeChecked();
    expect(box).toHaveAccessibleDescription("Learners never see it.");
  });

  it("passes select changes and validation state through to the element", async () => {
    const onChange = vi.fn();
    render(
      <Select aria-label="Difficulty" aria-invalid onChange={onChange}>
        <option value="beginner">Beginner</option>
        <option value="advanced">Advanced</option>
      </Select>,
    );

    const select = screen.getByRole("combobox", { name: "Difficulty" });
    await userEvent.selectOptions(select, "advanced");

    expect(onChange).toHaveBeenCalledOnce();
    expect(select).toHaveValue("advanced");
    expect(select).toHaveAttribute("aria-invalid", "true");
  });

  it("accepts typing in a textarea", async () => {
    render(<Textarea aria-label="Feedback" />);
    await userEvent.type(screen.getByRole("textbox"), "Nice work");
    expect(screen.getByRole("textbox", { name: "Feedback" })).toHaveValue(
      "Nice work",
    );
  });
});

describe("StatusBadge", () => {
  it("says the status in words, not only colour", () => {
    render(<StatusBadge tone="error" label="Rejected" />);
    expect(screen.getByText("Rejected")).toHaveAttribute("data-tone", "error");
  });
});

describe("Spinner", () => {
  it("announces loading on its own but stays silent inside a labelled button", () => {
    render(
      <>
        <Spinner />
        <button aria-busy>
          <Spinner decorative />
          Run
        </button>
      </>,
    );
    expect(screen.getByLabelText("Loading")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Run" })).toBeInTheDocument();
  });
});
