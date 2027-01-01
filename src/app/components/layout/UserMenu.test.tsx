import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderWithRouter } from "@/test/render";
import { UserMenu } from "./UserMenu";

const auth = vi.hoisted(() => ({ permissions: [] as string[] }));

vi.mock("@/app/context/auth", () => ({
  useAuth: () => ({
    user: {
      name: "Ada",
      email: "ada@example.com",
      permissions: auth.permissions,
    },
    logout: vi.fn(),
  }),
}));

async function openMenu() {
  renderWithRouter(<UserMenu />);
  await userEvent.click(screen.getByRole("button", { name: "Account menu" }));
}

describe("UserMenu", () => {
  beforeEach(() => {
    auth.permissions = [];
  });

  it("links to progress, without management for a learner", async () => {
    await openMenu();

    expect(screen.getByRole("menuitem", { name: "Progress" })).toHaveAttribute(
      "href",
      "/learn/progress",
    );
    expect(screen.queryByRole("menuitem", { name: "Manage" })).toBeNull();
  });

  it("links to management for the academy", async () => {
    auth.permissions = ["academy"];
    await openMenu();

    expect(screen.getByRole("menuitem", { name: "Manage" })).toHaveAttribute(
      "href",
      "/learn/manage",
    );
  });
});
