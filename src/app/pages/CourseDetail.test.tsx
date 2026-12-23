import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderRoutes } from "@/test/render";
import { CourseDetail } from "./CourseDetail";

const api = vi.hoisted(() => ({
  learning: {
    course: vi.fn(),
    moduleLessons: vi.fn(),
    learningPath: vi.fn(),
  },
  progress: { course: vi.fn(), lessons: vi.fn(), learningPath: vi.fn() },
}));
vi.mock("@/app/lib/api", () => ({ default: api }));

const COURSE = "11111111-1111-4111-8111-111111111111";
const PATH = "22222222-2222-4222-8222-222222222222";
const NEXT = "33333333-3333-4333-8333-333333333333";
const ok = <T,>(data: T) => Promise.resolve({ success: true, data });

const course = {
  id: COURSE,
  learningPathId: PATH,
  title: "JavaScript Basics",
  description: "Variables, loops and functions.",
  modules: [
    { id: "m1", courseId: COURSE, title: "Getting started", description: null },
    { id: "m2", courseId: COURSE, title: "Control flow", description: null },
  ],
};

const lessonsByModule: Record<string, Partial<ILessonSummary>[]> = {
  m1: [
    { id: "l1", title: "Hello, world", estimatedDuration: 5 },
    { id: "l2", title: "Variables", estimatedDuration: null },
  ],
  m2: [{ id: "l3", title: "If statements", estimatedDuration: 8 }],
};

const moduleProgress = (
  moduleId: string,
  title: string,
  completedLessons: number,
  totalLessons: number,
  percentage: number,
) => ({
  moduleId,
  title,
  completedLessons,
  totalLessons,
  totalExercises: 2,
  passedExercises: 0,
  percentage,
});

const render = (id = COURSE) =>
  renderRoutes(
    [{ path: "/learn/courses/:courseId", element: <CourseDetail /> }],
    `/learn/courses/${id}`,
  );

describe("CourseDetail", () => {
  beforeEach(() => {
    api.learning.course.mockImplementation(() => ok(course));
    api.learning.moduleLessons.mockImplementation((moduleId: string) =>
      Promise.resolve(lessonsByModule[moduleId]),
    );
    api.learning.learningPath.mockImplementation(() =>
      ok({ id: PATH, title: "Frontend Foundations" }),
    );
    api.progress.course.mockImplementation(() =>
      ok({
        courseId: COURSE,
        totalLessons: 3,
        completedLessons: 1,
        totalExercises: 4,
        passedExercises: 0,
        percentage: 14,
        modules: [
          moduleProgress("m1", "Getting started", 1, 2, 25),
          moduleProgress("m2", "Control flow", 0, 1, 0),
        ],
      }),
    );
    api.progress.lessons.mockImplementation(() =>
      ok([
        { lessonId: "l1", status: "completed" },
        { lessonId: "l2", status: "in_progress" },
      ]),
    );
  });

  it("builds the outline from the course and each module's lessons", async () => {
    render();

    expect(
      await screen.findByRole("heading", { name: "JavaScript Basics" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Getting started")).toBeInTheDocument();
    expect(screen.getByText("If statements")).toBeInTheDocument();
    expect(api.learning.moduleLessons).toHaveBeenCalledTimes(2);
    expect(
      await screen.findByRole("link", { name: "Frontend Foundations" }),
    ).toHaveAttribute("href", `/learn/paths/${PATH}`);
  });

  it("shows the backend's percentage and links onward to the first unfinished lesson", async () => {
    render();

    // 14% is what the backend sent; the counts alone would suggest otherwise.
    expect(await screen.findByText("14%")).toBeInTheDocument();
    const cta = await screen.findByRole("link", {
      name: /continue: variables/i,
    });
    expect(cta).toHaveAttribute("href", `/learn/courses/${COURSE}/lessons/l2`);
  });

  it("shows each module's backend totals and each lesson's status", async () => {
    render();

    const firstModule = await screen.findByRole("button", {
      name: "Getting started",
    });
    expect(firstModule).toHaveAttribute("aria-expanded", "true");
    expect(
      screen.getByRole("progressbar", {
        name: "Getting started: 25% complete",
      }),
    ).toBeInTheDocument();
    // Both modules report their own exercise totals from the backend.
    expect(screen.getAllByText(/0\/2 exercises/)).toHaveLength(2);

    const lessonLink = (name: RegExp) => screen.getByRole("link", { name });
    expect(lessonLink(/Completed Hello, world/)).toBeInTheDocument();
    expect(lessonLink(/In progress Variables.*Up next/)).toBeInTheDocument();
    expect(lessonLink(/Not started If statements/)).toBeInTheDocument();
  });

  it("folds finished modules, and lets the learner open them", async () => {
    api.progress.course.mockImplementation(() =>
      ok({
        courseId: COURSE,
        totalLessons: 3,
        completedLessons: 2,
        totalExercises: 0,
        passedExercises: 0,
        percentage: 66,
        modules: [
          moduleProgress("m1", "Getting started", 2, 2, 100),
          moduleProgress("m2", "Control flow", 0, 1, 0),
        ],
      }),
    );
    api.progress.lessons.mockImplementation(() =>
      ok([
        { lessonId: "l1", status: "completed" },
        { lessonId: "l2", status: "completed" },
      ]),
    );
    render();

    const toggle = await screen.findByRole("button", {
      name: "Getting started",
    });
    await screen.findByText("66%");
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("link", { name: /Hello, world/ })).toBeNull();

    await userEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("link", { name: /Hello, world/ })).toBeVisible();
  });

  it("points a finished course at the next course in its path", async () => {
    api.progress.course.mockImplementation(() =>
      ok({
        courseId: COURSE,
        totalLessons: 3,
        completedLessons: 3,
        totalExercises: 0,
        passedExercises: 0,
        percentage: 100,
        modules: [
          moduleProgress("m1", "Getting started", 2, 2, 100),
          moduleProgress("m2", "Control flow", 1, 1, 100),
        ],
      }),
    );
    api.progress.learningPath.mockImplementation(() =>
      ok({
        learningPathId: PATH,
        courses: [
          { courseId: COURSE, title: "JavaScript Basics" },
          { courseId: NEXT, title: "DOM Scripting" },
        ],
      }),
    );
    render();

    expect(
      await screen.findByText("You've completed this course"),
    ).toBeInTheDocument();
    expect(
      await screen.findByRole("link", { name: /Next course: DOM Scripting/ }),
    ).toHaveAttribute("href", `/learn/courses/${NEXT}`);
    expect(screen.getByRole("link", { name: /Review course/ })).toBeVisible();
  });

  it("treats a malformed id as not found without asking the backend", async () => {
    render("intro-to-javascript");

    expect(
      await screen.findByText("This course doesn't exist"),
    ).toBeInTheDocument();
    expect(api.learning.course).not.toHaveBeenCalled();
  });

  it("offers a retry when a module's lessons fail to load", async () => {
    api.learning.moduleLessons.mockImplementation((moduleId: string) =>
      moduleId === "m2"
        ? Promise.reject({ code: "X", message: "Boom", statusCode: 500 })
        : Promise.resolve(lessonsByModule[moduleId]),
    );
    render();

    expect(
      await screen.findByText("Couldn't load this course"),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /try again/i })).toBeVisible();
  });
});
