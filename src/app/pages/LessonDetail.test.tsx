import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { NotificationProvider } from "@/app/context/notificationContext";
import { renderRoutes } from "@/test/render";
import { LessonDetail } from "./LessonDetail";

const api = vi.hoisted(() => ({
  learning: {
    lesson: vi.fn(),
    course: vi.fn(),
    moduleLessons: vi.fn(),
    exercises: vi.fn(),
  },
  progress: { course: vi.fn(), lessons: vi.fn() },
}));
vi.mock("@/app/lib/api", () => ({ default: api }));

const COURSE = "11111111-1111-4111-8111-111111111111";
const uuid = (n: number) =>
  `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const [L1, L2, L3] = [uuid(1), uuid(2), uuid(3)];
const ok = <T,>(data: T) => Promise.resolve({ success: true, data });

const lessons: Record<string, ILessonSummary[]> = {
  m1: [
    { id: L1, moduleId: "m1", title: "Hello, world" },
    { id: L2, moduleId: "m1", title: "Variables" },
  ] as ILessonSummary[],
  m2: [{ id: L3, moduleId: "m2", title: "If statements" }] as ILessonSummary[],
};

const render = (lessonId: string) =>
  renderRoutes(
    [
      {
        path: "/learn/courses/:courseId/lessons/:lessonId",
        element: (
          <NotificationProvider>
            <LessonDetail />
          </NotificationProvider>
        ),
      },
    ],
    `/learn/courses/${COURSE}/lessons/${lessonId}`,
  );

describe("LessonDetail navigation", () => {
  beforeEach(() => {
    api.learning.course.mockImplementation(() =>
      ok({
        id: COURSE,
        title: "JavaScript Basics",
        modules: [
          { id: "m1", courseId: COURSE, title: "Getting started" },
          { id: "m2", courseId: COURSE, title: "Control flow" },
        ],
      }),
    );
    api.learning.moduleLessons.mockImplementation((moduleId: string) =>
      Promise.resolve(lessons[moduleId]),
    );
    api.learning.lesson.mockImplementation((id: string) =>
      ok({
        ...Object.values(lessons)
          .flat()
          .find((lesson) => lesson.id === id),
        content: "Some content",
        contentType: "markdown",
        estimatedDuration: null,
      }),
    );
    api.learning.exercises.mockImplementation(() =>
      Promise.resolve({ success: true, data: [], meta: {} }),
    );
    api.progress.course.mockImplementation(() =>
      ok({ courseId: COURSE, percentage: 33, modules: [] }),
    );
    api.progress.lessons.mockImplementation(() =>
      ok([{ lessonId: L1, status: "completed" }]),
    );
  });

  it("names the next lesson within the same module", async () => {
    render(L1);

    expect(await screen.findByText("Module 1")).toBeInTheDocument();
    const next = await screen.findByRole("link", {
      name: /Next lesson Variables/,
    });
    expect(next).toHaveAttribute(
      "href",
      `/learn/courses/${COURSE}/lessons/${L2}`,
    );
  });

  it("says when the next lesson opens a new module", async () => {
    render(L2);

    expect(
      await screen.findByRole("link", {
        name: /Next module: Control flow If statements/,
      }),
    ).toHaveAttribute("href", `/learn/courses/${COURSE}/lessons/${L3}`);
    expect(screen.getByRole("link", { name: /Previous/ })).toHaveAttribute(
      "href",
      `/learn/courses/${COURSE}/lessons/${L1}`,
    );
  });

  it("opens the course outline in a dialog and closes it on navigation", async () => {
    render(L2);

    await userEvent.click(
      await screen.findByRole("button", { name: "Course outline" }),
    );
    const dialog = screen.getByRole("dialog", { name: "Course outline" });
    expect(
      within(dialog).getByRole("link", { name: /Completed Hello, world/ }),
    ).toBeInTheDocument();
    expect(
      within(dialog).getByRole("link", { name: /Variables/ }),
    ).toHaveAttribute("aria-current", "page");

    await userEvent.click(
      within(dialog).getByRole("link", { name: /If statements/ }),
    );
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(
      await screen.findByRole("heading", { name: "If statements" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Module 2")).toBeInTheDocument();
  });
});
