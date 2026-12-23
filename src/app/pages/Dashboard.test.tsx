import { screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AuthProvider } from "@/app/context/authContext";
import { renderRoutes } from "@/test/render";
import { Dashboard } from "./Dashboard";

const api = vi.hoisted(() => ({
  auth: { me: vi.fn() },
  learning: {
    learningPaths: vi.fn(),
    exercise: vi.fn(),
    lesson: vi.fn(),
    module: vi.fn(),
  },
  progress: {
    enrollments: vi.fn(),
    learningPath: vi.fn(),
    lessons: vi.fn(),
    exercises: vi.fn(),
  },
  dashboard: {} as Record<string, unknown>,
}));
vi.mock("@/app/lib/api", async () => {
  // The sample-data module is real: the test checks what learners will see.
  const sample = await vi.importActual<{ default: object }>(
    "@/app/lib/api/features/dashboard.api",
  );
  return { default: { ...api, dashboard: sample.default } };
});

const uuid = (n: number) =>
  `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const ok = <T,>(data: T) => Promise.resolve({ success: true, data });
const page = <T,>(data: T[]) =>
  Promise.resolve({
    success: true,
    data,
    meta: {
      page: 1,
      limit: 12,
      total: data.length,
      totalPages: 1,
      hasNext: false,
      hasPrevious: false,
    },
  });
const path = (n: number, title: string) => ({
  id: uuid(n),
  title,
  description: null,
  difficulty: "beginner",
});
const summary = (percentage: number) => ({
  totalLessons: 10,
  completedLessons: 3,
  totalExercises: 4,
  passedExercises: 1,
  percentage,
});

const render = () =>
  renderRoutes([
    {
      path: "/",
      element: (
        <AuthProvider>
          <Dashboard />
        </AuthProvider>
      ),
    },
  ]);

describe("Dashboard", () => {
  beforeEach(() => {
    api.progress.enrollments.mockImplementation(() =>
      ok([
        {
          id: "e1",
          learningPathId: uuid(1),
          status: "active",
          lastActivityAt: null,
          learningPath: path(1, "Frontend Foundations"),
        },
        {
          id: "e2",
          learningPathId: uuid(2),
          status: "dropped",
          lastActivityAt: null,
          learningPath: path(2, "Dropped Path"),
        },
      ]),
    );
    api.progress.learningPath.mockImplementation(() => ok(summary(37)));
    api.progress.exercises.mockImplementation(() =>
      ok([
        {
          id: "p1",
          exerciseId: uuid(11),
          status: "passed",
          attempts: 2,
          bestScore: 80,
          lastAttemptedAt: "2026-12-20T10:00:00Z",
        },
        {
          id: "p2",
          exerciseId: uuid(12),
          status: "attempted",
          attempts: 1,
          bestScore: null,
          lastAttemptedAt: "2026-12-22T10:00:00Z",
        },
      ]),
    );
    api.learning.exercise.mockImplementation((id: string) =>
      id === uuid(12)
        ? Promise.reject({
            code: "NOT_FOUND",
            message: "gone",
            statusCode: 404,
          })
        : ok({ id, title: "FizzBuzz", maxScore: 100 }),
    );
    api.progress.lessons.mockImplementation(() =>
      ok([
        {
          id: "l1",
          lessonId: uuid(21),
          status: "completed",
          completedAt: "2026-12-21T10:00:00Z",
        },
        {
          id: "l2",
          lessonId: uuid(22),
          status: "in_progress",
          completedAt: null,
        },
      ]),
    );
    api.learning.lesson.mockImplementation((id: string) =>
      ok({ id, title: "Variables", moduleId: uuid(31) }),
    );
    api.learning.module.mockImplementation(() =>
      ok({ id: uuid(31), courseId: uuid(41), title: "Basics" }),
    );
    api.learning.learningPaths.mockImplementation(() =>
      page([path(1, "Frontend Foundations"), path(3, "Backend with Python")]),
    );
  });

  it("shows active enrollments with the backend's percentage, hiding dropped ones", async () => {
    render();
    const section = (
      await screen.findByRole("heading", { name: "Continue learning" })
    ).closest("section")!;

    expect(await within(section).findByText("37%")).toBeInTheDocument();
    expect(
      within(section).getByText("Frontend Foundations"),
    ).toBeInTheDocument();
    expect(within(section).queryByText("Dropped Path")).toBeNull();
  });

  it("lists recent exercise attempts newest first, keeping removed exercises as history", async () => {
    render();
    const section = (
      await screen.findByRole("heading", {
        name: "Recently attempted exercises",
      })
    ).closest("section")!;

    const rows = await within(section).findAllByRole("listitem");
    expect(
      await within(rows[0]).findByText("Exercise no longer available"),
    ).toBeInTheDocument();
    expect(
      await within(rows[1]).findByRole("link", { name: "FizzBuzz" }),
    ).toHaveAttribute("href", `/learn/exercises/${uuid(11)}`);
    expect(rows[1]).toHaveTextContent("Best 80/100");
    expect(rows[1]).toHaveTextContent("Passed");
  });

  it("links completed lessons through their module's course, ignoring lessons only opened", async () => {
    render();
    const section = (
      await screen.findByRole("heading", { name: "Completed lessons" })
    ).closest("section")!;

    expect(
      await within(section).findByRole("link", { name: "Variables" }),
    ).toHaveAttribute("href", `/learn/courses/${uuid(41)}/lessons/${uuid(21)}`);
    expect(within(section).getAllByRole("listitem")).toHaveLength(1);
  });

  it("badges sample-data sections and gives them no links", async () => {
    render();
    const samples = [
      ["Recommended next", "Loops and iteration"],
      ["Recently accessed courses", "Working with the DOM"],
    ];
    for (const [name, sampleRow] of samples) {
      const section = (await screen.findByRole("heading", { name })).closest(
        "section",
      )!;
      expect(await within(section).findByText(sampleRow)).toBeInTheDocument();
      expect(within(section).getByText("Sample data")).toBeInTheDocument();
      expect(within(section).queryAllByRole("link")).toHaveLength(0);
    }
  });

  it("suggests only paths the learner has not joined", async () => {
    render();
    const section = (
      await screen.findByRole("heading", { name: "Explore learning paths" })
    ).closest("section")!;

    expect(
      await within(section).findByText("Backend with Python"),
    ).toBeInTheDocument();
    expect(within(section).queryByText("Frontend Foundations")).toBeNull();
  });

  it("keeps the rest of the dashboard when one section fails", async () => {
    api.progress.enrollments.mockImplementation(() =>
      Promise.reject({ code: "X", message: "Down", statusCode: 503 }),
    );
    render();

    expect(
      await screen.findByText("Couldn't load this list of paths"),
    ).toBeInTheDocument();
    expect(
      await screen.findByRole("link", { name: "FizzBuzz" }),
    ).toBeInTheDocument();
  });

  it("invites a learner with no enrollments to browse the catalog", async () => {
    api.progress.enrollments.mockImplementation(() => ok([]));
    render();

    expect(
      await screen.findByText("You haven't joined a learning path yet"),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Browse learning paths" }),
    ).toHaveAttribute("href", "/learn/paths");
  });
});
