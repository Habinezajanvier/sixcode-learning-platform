import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ThemeProvider } from "@/app/context/themeContext";
import { renderWithRouter } from "@/test/render";
import { PublicFooter } from "./PublicFooter";
import { PublicNav } from "./PublicNav";

const auth = vi.hoisted(() => ({ isAuthenticated: false }));

vi.mock("@/app/context/auth", () => ({
  useAuth: () => ({
    isAuthenticated: auth.isAuthenticated,
    user: auth.isAuthenticated
      ? { name: "Ada", email: "ada@example.com", permissions: [] }
      : null,
  }),
}));
vi.mock("@/app/lib/constant", () => ({
  VITE_SIX_CODE_URL: "https://accounts.example.com/register",
}));

const renderNav = () =>
  renderWithRouter(
    <ThemeProvider>
      <PublicNav />
      <button>Outside</button>
    </ThemeProvider>,
  );
const explore = () => screen.getByRole("button", { name: "Explore" });
const expectOpen = (open: boolean) =>
  expect(explore()).toHaveAttribute("aria-expanded", String(open));

describe("PublicNav", () => {
  beforeEach(() => {
    auth.isAuthenticated = false;
  });

  it("opens Explore on hover and closes it once the pointer leaves", async () => {
    renderNav();
    await userEvent.hover(explore());
    expectOpen(true);
    await userEvent.unhover(explore());
    await waitFor(() => expectOpen(false));
  });

  it("keeps Explore open on the click that follows a hover, then toggles", async () => {
    renderNav();
    await userEvent.click(explore());
    expectOpen(true);
    await userEvent.click(explore());
    expectOpen(false);
  });

  it("opens from the keyboard; Escape closes it and returns focus", async () => {
    renderNav();
    explore().focus();
    await userEvent.keyboard("{Enter}");
    expectOpen(true);
    await userEvent.tab();
    expect(screen.getByRole("link", { name: /Learning paths/ })).toHaveFocus();
    await userEvent.keyboard("{Escape}");
    expectOpen(false);
    expect(explore()).toHaveFocus();
  });

  it("closes Explore when focus or a press lands outside", async () => {
    renderNav();
    explore().focus();
    await userEvent.keyboard("{Enter}");
    await userEvent.click(screen.getByRole("button", { name: "Outside" }));
    expectOpen(false);
  });

  it("offers every destination in the mobile menu and closes on choosing one", async () => {
    renderNav();
    await userEvent.click(screen.getByRole("button", { name: "Open menu" }));
    const menu = within(screen.getByRole("dialog", { name: "Menu" }));
    const href = (name: string) =>
      menu.getByRole("link", { name }).getAttribute("href");

    expect(href("Learning paths")).toBe("/learn/paths");
    expect(href("Exercises")).toBe("/learn/exercises");
    expect(href("Contests")).toBe("/learn/contests");
    expect(href("Sign in")).toBe("/login");
    expect(href("Create an account")).toBe(
      "https://accounts.example.com/register",
    );

    await userEvent.click(menu.getByRole("link", { name: "How it works" }));
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("offers the dashboard and account menu once signed in", () => {
    auth.isAuthenticated = true;
    renderNav();
    expect(screen.getByRole("link", { name: "Dashboard" })).toHaveAttribute(
      "href",
      "/learn",
    );
    expect(screen.queryByRole("link", { name: "Sign in" })).toBeNull();
    expect(screen.getByRole("button", { name: "Account menu" })).toBeVisible();
  });
});

describe("PublicFooter", () => {
  it("links to learning, contests and account creation", () => {
    renderWithRouter(<PublicFooter />);
    for (const [name, href] of [
      ["Learning paths", "/learn/paths"],
      ["Contests", "/learn/contests"],
      ["Create an account", "https://accounts.example.com/register"],
    ]) {
      expect(screen.getByRole("link", { name })).toHaveAttribute("href", href);
    }
  });
});
