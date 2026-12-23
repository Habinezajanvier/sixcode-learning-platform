import { screen } from "@testing-library/react";
import { data, Link, Outlet } from "react-router";
import { describe, expect, it, vi } from "vitest";
import { renderRoutes } from "@/test/render";
import { RouteError } from "./RouteError";

function Crash({ message }: { message: string }): never {
  throw new Error(message);
}

const Layout = () => (
  <div>
    <nav>
      <Link to="/">Layout nav</Link>
    </nav>
    <Outlet />
  </div>
);

describe("RouteError", () => {
  it("replaces a crashing page inside its layout", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    renderRoutes([
      {
        Component: Layout,
        children: [
          {
            path: "/",
            ErrorBoundary: RouteError,
            element: <Crash message="render failed" />,
          },
        ],
      },
    ]);

    expect(await screen.findByText("Something went wrong")).toBeInTheDocument();
    expect(screen.getByText("Layout nav")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /reload page/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /back to home/i })).toHaveAttribute(
      "href",
      "/",
    );
  });

  it("asks for a reload when a page chunk from an old deploy is gone", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    renderRoutes([
      {
        path: "/",
        ErrorBoundary: RouteError,
        element: (
          <Crash message="Failed to fetch dynamically imported module: /assets/Exercise-abc.js" />
        ),
      },
    ]);

    expect(
      await screen.findByText("A new version is available"),
    ).toBeInTheDocument();
  });

  it("shows not-found copy for a thrown 404 response", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    renderRoutes([
      {
        path: "/",
        ErrorBoundary: RouteError,
        loader: () => {
          throw data(null, { status: 404 });
        },
        element: <p>never rendered</p>,
      },
    ]);

    expect(
      await screen.findByText("This page doesn't exist"),
    ).toBeInTheDocument();
  });
});
