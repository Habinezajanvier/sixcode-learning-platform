import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { NotificationProvider } from "@/app/context/notificationContext";
import { renderRoutes } from "@/test/render";
import { LearningPathDetail } from "./LearningPathDetail";

const api = vi.hoisted(() => ({
  learning: { learningPath: vi.fn(), courses: vi.fn() },
  progress: {
    learningPath: vi.fn(),
    enroll: vi.fn(),
    dropEnrollment: vi.fn(),
  },
}));
vi.mock("@/app/lib/api", () => ({ default: api }));

const PATH = "22222222-2222-4222-8222-222222222222";
const C1 = "33333333-3333-4333-8333-333333333331";
const C2 = "33333333-3333-4333-8333-333333333332";
const ok = <T,>(data: T) => Promise.resolve({ success: true, data });
const summary = (percentage: number) => ({
  totalLessons: 4,
  completedLessons: percentage === 100 ? 4 : percentage > 0 ? 2 : 0,
  totalExercises: 0,
  passedExercises: 0,
  percentage,
});
const progress = (
  status: EnrollmentStatus | null,
  [first, second]: [number, number],
) => ({
  learningPathId: PATH,
  enrollment: status && { id: "e1", learningPathId: PATH, status },
  ...summary(Math.round((first + second) / 2)),
  courses: [
    { courseId: C1, title: "HTML Basics", ...summary(first) },
    { courseId: C2, title: "CSS Layout", ...summary(second) },
  ],
});

const render = () =>
  renderRoutes(
    [
      {
        path: "/learn/paths/:pathId",
        element: (
          <NotificationProvider>
            <LearningPathDetail />
          </NotificationProvider>
        ),
      },
    ],
    `/learn/paths/${PATH}`,
  );

describe("LearningPathDetail", () => {
  beforeEach(() => {
    api.learning.learningPath.mockImplementation(() =>
      ok({
        id: PATH,
        title: "Frontend Foundations",
        description: "Build for the web.",
        difficulty: "beginner",
      }),
    );
    api.learning.courses.mockImplementation(() =>
      Promise.resolve({
        success: true,
        data: [
          { id: C1, title: "HTML Basics", description: null },
          { id: C2, title: "CSS Layout", description: null },
        ],
        meta: { page: 1, limit: 100, total: 2, totalPages: 1 },
      }),
    );
  });

  it("lets a learner who hasn't joined join the path", async () => {
    let status: EnrollmentStatus | null = null;
    api.progress.learningPath.mockImplementation(() =>
      ok(progress(status, [0, 0])),
    );
    api.progress.enroll.mockImplementation(() => {
      status = "active";
      return ok({ id: "e1", status });
    });
    render();

    expect(await screen.findByText("Not enrolled")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Join path" }));

    expect(api.progress.enroll).toHaveBeenCalledWith(PATH);
    expect(
      await screen.findByRole("link", { name: /Start path/ }),
    ).toHaveAttribute("href", `/learn/courses/${C1}`);
    expect(screen.getByText("Enrolled")).toBeInTheDocument();
  });

  it("offers a dropped learner the chance to rejoin", async () => {
    api.progress.learningPath.mockImplementation(() =>
      ok(progress("dropped", [50, 0])),
    );
    render();

    expect(
      await screen.findByRole("button", { name: "Rejoin path" }),
    ).toBeInTheDocument();
    // Their earlier work still counts, so the meter shows it.
    expect(screen.getByText("25%")).toBeInTheDocument();
  });

  it("continues with the first unfinished course and marks each course's state", async () => {
    api.progress.learningPath.mockImplementation(() =>
      ok(progress("active", [100, 50])),
    );
    render();

    expect(
      await screen.findByRole("link", { name: /Continue: CSS Layout/ }),
    ).toHaveAttribute("href", `/learn/courses/${C2}`);
    const courses = screen.getByRole("region", { name: "Courses" });
    expect(
      within(courses).getByRole("link", { name: /HTML Basics.*Completed/ }),
    ).toBeInTheDocument();
    expect(
      within(courses).getByRole("link", { name: /CSS Layout.*In progress/ }),
    ).toBeInTheDocument();
  });

  it("offers a review once the path is complete", async () => {
    api.progress.learningPath.mockImplementation(() =>
      ok(progress("completed", [100, 100])),
    );
    render();

    expect(
      await screen.findByRole("link", { name: /Review path/ }),
    ).toHaveAttribute("href", `/learn/courses/${C1}`);
    expect(screen.getAllByText("Completed").length).toBeGreaterThan(0);
  });

  it("asks before leaving the path", async () => {
    let status: EnrollmentStatus = "active";
    api.progress.learningPath.mockImplementation(() =>
      ok(progress(status, [50, 0])),
    );
    api.progress.dropEnrollment.mockImplementation(() => {
      status = "dropped";
      return Promise.resolve();
    });
    render();

    await userEvent.click(
      await screen.findByRole("button", { name: "Leave path" }),
    );
    const dialog = screen.getByRole("alertdialog");
    await userEvent.click(
      within(dialog).getByRole("button", { name: "Leave path" }),
    );

    expect(api.progress.dropEnrollment).toHaveBeenCalledWith(PATH);
    expect(
      await screen.findByRole("button", { name: "Rejoin path" }),
    ).toBeInTheDocument();
  });

  it("still lists the courses when progress fails to load", async () => {
    api.progress.learningPath.mockRejectedValue(new Error("boom"));
    render();

    expect(
      await screen.findByText(/progress on this path couldn't be loaded/),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /HTML Basics/ })).toHaveAttribute(
      "href",
      `/learn/courses/${C1}`,
    );
  });
});
