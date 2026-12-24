import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderRoutes } from "@/test/render";
import { Progress } from "./Progress";

const api = vi.hoisted(() => ({
  learning: { exercise: vi.fn() },
  progress: {
    enrollments: vi.fn(),
    learningPath: vi.fn(),
    course: vi.fn(),
    lessons: vi.fn(),
    exercises: vi.fn(),
  },
}));
vi.mock("@/app/lib/api", () => ({ default: api }));

const uuid = (n: number) =>
  `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const ok = <T,>(data: T) => Promise.resolve({ success: true, data });
const [PATH, DROPPED, COURSE, EXERCISE] = [uuid(1), uuid(2), uuid(3), uuid(4)];

const summary = (
  completedLessons: number,
  totalLessons: number,
  percentage: number,
) => ({
  completedLessons,
  totalLessons,
  passedExercises: 0,
  totalExercises: 0,
  percentage,
});

const enrollment = (id: string, title: string, status: EnrollmentStatus) => ({
  id: `e-${id}`,
  learningPathId: id,
  status,
  lastActivityAt: null,
  learningPath: { id, title },
});

const render = () => renderRoutes([{ path: "/", element: <Progress /> }], "/");

describe("Progress", () => {
  beforeEach(() => {
    api.progress.enrollments.mockImplementation(() =>
      ok([
        enrollment(PATH, "Frontend Foundations", "active"),
        enrollment(DROPPED, "Backend with Node.js", "dropped"),
      ]),
    );
    api.progress.learningPath.mockImplementation(() =>
      ok({
        learningPathId: PATH,
        enrollment: { status: "active" },
        // Deliberately inconsistent: the page must show the backend's figure.
        ...summary(4, 10, 37),
        courses: [
          { courseId: COURSE, title: "HTML & CSS", ...summary(4, 5, 80) },
        ],
      }),
    );
    api.progress.course.mockImplementation(() =>
      ok({
        courseId: COURSE,
        ...summary(4, 5, 80),
        modules: [
          { moduleId: "m1", title: "Your first page", ...summary(3, 3, 100) },
          { moduleId: "m2", title: "Styling", ...summary(1, 2, 50) },
        ],
      }),
    );
    api.progress.lessons.mockImplementation(() => ok([]));
    api.progress.exercises.mockImplementation(() =>
      ok([
        {
          id: "p1",
          exerciseId: EXERCISE,
          status: "attempted",
          attempts: 3,
          bestScore: 12,
          lastAttemptedAt: new Date().toISOString(),
        },
      ]),
    );
    api.learning.exercise.mockImplementation(() =>
      ok({ id: EXERCISE, title: "FizzBuzz", maxScore: 20 }),
    );
  });

  it("shows each joined path with the backend's figures, leaving dropped ones out", async () => {
    render();

    expect(
      await screen.findByRole("progressbar", {
        name: "Frontend Foundations: 37% complete",
      }),
    ).toHaveAttribute("aria-valuenow", "37");
    expect(screen.getByText("Enrolled")).toBeInTheDocument();
    expect(
      screen.getByRole("progressbar", { name: "HTML & CSS: 80% complete" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "HTML & CSS" })).toHaveAttribute(
      "href",
      `/learn/courses/${COURSE}`,
    );
    expect(screen.queryByText("Backend with Node.js")).toBeNull();
  });

  it("loads a course's modules only when they are asked for", async () => {
    render();

    const toggle = await screen.findByRole("button", { name: /Show modules/ });
    expect(api.progress.course).not.toHaveBeenCalled();

    await userEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(
      await screen.findByRole("progressbar", {
        name: "Your first page: 100% complete",
      }),
    ).toBeInTheDocument();
    const styling = screen.getByText("Styling").closest("li") as HTMLElement;
    expect(within(styling).getByText("In progress")).toBeInTheDocument();
    expect(within(styling).getByText("1/2 lessons")).toBeInTheDocument();
  });

  it("lists attempted exercises with status, attempts and best score", async () => {
    render();

    const section = await screen.findByRole("region", { name: "Exercises" });
    // DataTable renders its grid and card layouts at once.
    expect(
      (await within(section).findAllByRole("link", { name: "FizzBuzz" }))[0],
    ).toHaveAttribute("href", `/learn/exercises/${EXERCISE}`);
    expect(within(section).getAllByText("Attempted").length).toBeGreaterThan(0);
    expect(within(section).getAllByText("12/20").length).toBeGreaterThan(0);
  });

  it("points to the catalog when no path is joined", async () => {
    api.progress.enrollments.mockImplementation(() => ok([]));
    api.progress.exercises.mockImplementation(() => ok([]));
    render();

    expect(
      await screen.findByText("You haven't joined a path yet"),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Browse learning paths" }),
    ).toHaveAttribute("href", "/learn/paths");
    expect(screen.getByText("No exercises attempted yet")).toBeInTheDocument();
  });
});
