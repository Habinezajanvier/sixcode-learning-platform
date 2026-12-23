import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderRoutes } from "@/test/render";
import { LearningPaths } from "./LearningPaths";

const api = vi.hoisted(() => ({
  learning: { learningPaths: vi.fn() },
  progress: { enrollments: vi.fn() },
}));
vi.mock("@/app/lib/api", () => ({ default: api }));

const uuid = (n: number) =>
  `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const PATHS = [
  { id: uuid(1), title: "Frontend Foundations", difficulty: "beginner" },
  { id: uuid(2), title: "Backend with Node", difficulty: "intermediate" },
];
const page = (data: object[]) =>
  Promise.resolve({
    success: true,
    data,
    meta: { page: 1, limit: 12, total: data.length, totalPages: 1 },
  });

const render = () => renderRoutes([{ path: "/", element: <LearningPaths /> }]);
const lastQuery = () =>
  api.learning.learningPaths.mock.lastCall?.[0] as LearningPathQuery;

describe("LearningPaths", () => {
  beforeEach(() => {
    api.learning.learningPaths.mockImplementation((query: LearningPathQuery) =>
      page(
        PATHS.filter(
          (p) =>
            (!query.search || p.title.includes(query.search)) &&
            (!query.difficulty || p.difficulty === query.difficulty),
        ),
      ),
    );
    api.progress.enrollments.mockImplementation(() =>
      Promise.resolve({
        success: true,
        data: [{ id: "e1", learningPathId: uuid(2), status: "active" }],
      }),
    );
  });

  it("marks the paths the learner has joined", async () => {
    render();

    expect(
      await screen.findByRole("link", { name: /Enrolled.*Backend with Node/ }),
    ).toHaveTextContent("Continue path");
    expect(
      screen.getByRole("link", { name: /Frontend Foundations/ }),
    ).toHaveTextContent("View path");
  });

  it("searches and filters through the backend", async () => {
    render();
    await screen.findByText("Frontend Foundations");

    await userEvent.type(
      screen.getByRole("textbox", { name: "Search learning paths" }),
      "Node",
    );
    await waitFor(() => expect(lastQuery().search).toBe("Node"));
    expect(screen.queryByText("Frontend Foundations")).not.toBeInTheDocument();

    await userEvent.selectOptions(
      screen.getByRole("combobox", { name: "Difficulty" }),
      "advanced",
    );
    expect(lastQuery()).toMatchObject({
      search: "Node",
      difficulty: "advanced",
      status: "published",
      page: 1,
    });
    expect(
      await screen.findByText("No learning paths match"),
    ).toBeInTheDocument();

    await userEvent.click(
      screen.getByRole("button", { name: "Clear filters" }),
    );
    expect(await screen.findByText("Frontend Foundations")).toBeInTheDocument();
    expect(lastQuery().search).toBeUndefined();
    expect(lastQuery().difficulty).toBeUndefined();
  });

  it("still shows the catalog when enrollments fail", async () => {
    api.progress.enrollments.mockRejectedValue(new Error("boom"));
    render();

    expect(
      await screen.findByRole("link", { name: /Backend with Node/ }),
    ).toHaveTextContent("View path");
  });
});
