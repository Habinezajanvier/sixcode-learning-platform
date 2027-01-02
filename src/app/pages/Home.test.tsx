import { screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { renderWithRouter } from "@/test/render";
import { Home } from "./Home";

vi.mock("@/app/context/auth", () => ({
  useAuth: () => ({ isAuthenticated: false, user: null }),
}));

describe("Home", () => {
  it("presents the four capabilities", () => {
    renderWithRouter(<Home />);
    const section = within(
      screen.getByRole("region", { name: /Everything you need/ }),
    );
    expect(
      section.getAllByRole("heading", { level: 3 }).map((h) => h.textContent),
    ).toEqual([
      "Structured learning",
      "Hands-on practice",
      "Instant feedback",
      "Coding challenges",
    ]);
  });

  it("explains how it works in four ordered steps, where the navigation links", () => {
    renderWithRouter(<Home />);
    const section = screen.getByRole("region", { name: /Put them into/ });
    expect(section).toHaveAttribute("id", "how-it-works");
    expect(
      within(within(section).getByRole("list")).getAllByRole("listitem"),
    ).toHaveLength(4);
  });

  it("marks the progress and contest previews as sample data", () => {
    renderWithRouter(<Home />);
    for (const name of ["Sample learning progress", "Sample contest"]) {
      const preview = within(screen.getByRole("group", { name }));
      expect(preview.getByText("Sample data")).toBeInTheDocument();
    }
  });

  it("leads to real destinations, its own sections included", () => {
    const { container } = renderWithRouter(<Home />);
    const href = (name: string) =>
      screen.getByRole("link", { name }).getAttribute("href");
    expect(href("Explore contests")).toBe("/learn/contests");
    expect(href("Start learning")).toBe("/learn");
    expect(href("Explore the platform")).toBe("/#platform");
    expect(container.querySelector("#platform")).not.toBeNull();
  });

  it("never skips a heading level", () => {
    renderWithRouter(<Home />);
    const levels = screen
      .getAllByRole("heading")
      .map((heading) => Number(heading.tagName[1]));
    expect(levels.filter((level) => level === 1)).toHaveLength(1);
    levels.forEach((level, i) =>
      expect(level - (levels[i - 1] ?? 0)).toBeLessThanOrEqual(1),
    );
  });
});
