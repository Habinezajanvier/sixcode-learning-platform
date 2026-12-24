import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { extractHeadings } from "@/app/lib/markdown";
import { Markdown } from "./Markdown";

const renderMarkdown = (content: string) =>
  render(<Markdown content={content} headings={extractHeadings(content)} />);

describe("Markdown", () => {
  it("renders headings one level down, with the ids the contents list uses", () => {
    renderMarkdown("# Basics\n\n## Setup\n\nText\n\n## Setup");

    expect(
      screen.getByRole("heading", { level: 2, name: "Basics" }),
    ).toHaveAttribute("id", "basics");
    const setups = screen.getAllByRole("heading", { level: 3, name: "Setup" });
    expect(setups.map((h) => h.id)).toEqual(["setup", "setup-2"]);
  });

  it("shows code blocks with their language and copies them", async () => {
    const user = userEvent.setup();
    renderMarkdown('```js\nconsole.log("hi");\n```');

    expect(screen.getByText("js")).toBeInTheDocument();
    expect(screen.getByText('console.log("hi");')).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Copy code" }));
    expect(await navigator.clipboard.readText()).toBe('console.log("hi");');
    expect(screen.getByRole("button", { name: "Copied" })).toBeInTheDocument();
  });

  it("renders GitHub-flavoured tables and inline code", () => {
    renderMarkdown("| Value | Type |\n| --- | --- |\n| `42` | number |");

    expect(
      screen.getByRole("columnheader", { name: "Value" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("cell", { name: "number" })).toBeInTheDocument();
  });

  it("opens external links in a new tab without handing over the page", () => {
    renderMarkdown("[MDN](https://developer.mozilla.org) and [next](/learn)");

    expect(screen.getByRole("link", { name: "MDN" })).toHaveAttribute(
      "rel",
      "noopener noreferrer",
    );
    expect(screen.getByRole("link", { name: "next" })).not.toHaveAttribute(
      "target",
    );
  });

  it("never turns raw HTML or script links into markup", () => {
    const { container } = renderMarkdown(
      '<img src=x onerror="alert(1)">\n\n[click](javascript:alert(1))',
    );

    expect(container.querySelector("img")).toBeNull();
    const anchor = screen.getByText("click").closest("a");
    expect(anchor?.getAttribute("href") ?? "").not.toMatch(/javascript:/i);
  });
});
