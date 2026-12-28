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
    exercise: vi.fn(),
  },
  files: { signedUrl: vi.fn() },
  progress: {
    course: vi.fn(),
    lessons: vi.fn(),
    exercises: vi.fn(),
    updateLesson: vi.fn(),
  },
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
    api.progress.exercises.mockImplementation(() => ok([]));
    api.progress.updateLesson.mockImplementation(() => ok({}));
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

describe("LessonDetail reading", () => {
  const MODULE = uuid(10);
  const EXERCISE = uuid(20);
  const lessonWith = (overrides: Partial<ILesson>) =>
    api.learning.lesson.mockImplementation(() =>
      ok({
        id: L2,
        moduleId: MODULE,
        title: "Variables",
        contentType: "markdown",
        estimatedDuration: 10,
        content:
          "# Variables\n\n## let\n\nUse `let`.\n\n## const\n\nPrefer it.",
        payload: null,
        ...overrides,
      }),
    );

  beforeEach(() => {
    lessonWith({});
    api.learning.course.mockImplementation(() =>
      ok({ id: COURSE, title: "JavaScript Basics", modules: [] }),
    );
    api.learning.exercises.mockImplementation(() =>
      Promise.resolve({ success: true, data: [], meta: {} }),
    );
    api.progress.course.mockImplementation(() =>
      ok({ courseId: COURSE, percentage: 0, modules: [] }),
    );
    api.progress.lessons.mockImplementation(() => ok([]));
    api.progress.exercises.mockImplementation(() => ok([]));
    api.progress.updateLesson.mockImplementation(() => ok({}));
  });

  it("renders the Markdown with a contents list, without repeating the title", async () => {
    render(L2);

    expect(
      await screen.findByRole("heading", { level: 3, name: "let" }),
    ).toHaveAttribute("id", "let");
    expect(screen.getAllByRole("heading", { name: "Variables" })).toHaveLength(
      1,
    );
    const toc = screen.getByRole("navigation", { name: "On this page" });
    expect(within(toc).getByRole("link", { name: "const" })).toHaveAttribute(
      "href",
      "#const",
    );
    expect(screen.getByText("10 min read")).toBeInTheDocument();
  });

  it("records the visit silently and shows the lesson as in progress", async () => {
    let visited = false;
    api.progress.updateLesson.mockImplementation(() => {
      visited = true;
      return ok({});
    });
    api.progress.lessons.mockImplementation(() =>
      ok(visited ? [{ lessonId: L2, status: "in_progress" }] : []),
    );
    render(L2);

    expect(await screen.findByText("In progress")).toBeInTheDocument();
    expect(api.progress.updateLesson).toHaveBeenCalledTimes(1);
    expect(api.progress.updateLesson).toHaveBeenCalledWith(L2, "in_progress", {
      silent: true,
    });
  });

  it("offers to resume reading, and forgets the place once complete", async () => {
    localStorage.setItem(`lesson-position:${L2}`, "1500");
    let completed = false;
    api.progress.updateLesson.mockImplementation(
      (_: string, status: LessonProgressStatus) => {
        if (status === "completed") completed = true;
        return ok({});
      },
    );
    api.progress.lessons.mockImplementation(() =>
      ok(completed ? [{ lessonId: L2, status: "completed" }] : []),
    );
    render(L2);

    await userEvent.click(
      await screen.findByRole("button", { name: "Resume reading" }),
    );
    expect(window.scrollTo).toHaveBeenCalledWith({
      top: 1500,
      behavior: "smooth",
    });
    expect(screen.queryByRole("button", { name: "Resume reading" })).toBeNull();

    await userEvent.click(
      screen.getByRole("button", { name: "Mark as complete" }),
    );
    expect(
      await screen.findByRole("button", { name: "Completed" }),
    ).toBeDisabled();
    expect(localStorage.getItem(`lesson-position:${L2}`)).toBeNull();
  });

  it("links related exercises with the learner's status on each", async () => {
    api.learning.exercises.mockImplementation(() =>
      Promise.resolve({
        success: true,
        data: [
          {
            id: EXERCISE,
            title: "Say hello",
            exerciseType: "coding",
            difficulty: "beginner",
            maxScore: 10,
            description: null,
            languages: [{ language: "python" }],
            progress: { status: "passed", attempts: 2, bestScore: 10 },
          },
        ],
        meta: {},
      }),
    );
    render(L2);

    const practice = await screen.findByRole("region", { name: "Practice" });
    expect(await within(practice).findByText("Passed")).toBeInTheDocument();
    expect(within(practice).getByText("Best 10/10")).toBeInTheDocument();
    expect(
      within(practice).getByRole("link", { name: /Open in IDE/ }),
    ).toHaveAttribute("href", `/learn/exercises/${EXERCISE}`);
    expect(within(practice).getByText("Python")).toBeInTheDocument();
  });

  it("embeds a video lesson and keeps its notes", async () => {
    lessonWith({
      contentType: "video",
      content: "Watch for the loop.",
      payload: {
        source: {
          kind: "external",
          provider: "youtube",
          url: "https://www.youtube.com/watch?v=aqz-KE-bpKQ",
        },
        durationSeconds: 635,
      },
    });
    render(L2);

    expect(await screen.findByTitle("Video: Variables")).toHaveAttribute(
      "src",
      "https://www.youtube-nocookie.com/embed/aqz-KE-bpKQ",
    );
    expect(screen.getByText("Watch for the loop.")).toBeInTheDocument();
    expect(screen.getByText("Video · 10:35")).toBeInTheDocument();
    expect(screen.getByText("10 min watch")).toBeInTheDocument();
  });

  it("plays an uploaded video and its captions through signed links", async () => {
    const [VIDEO, CAPTIONS] = [uuid(30), uuid(31)];
    lessonWith({
      contentType: "video",
      content: null,
      payload: {
        source: { kind: "file", fileId: VIDEO },
        captions: [{ language: "en", fileId: CAPTIONS }],
      },
    });
    api.files.signedUrl.mockImplementation((id: string) =>
      Promise.resolve({
        url: `https://api.test/files/${id}/signed-content?signature=s`,
        expiresAt: new Date(Date.now() + 3_600_000).toISOString(),
      }),
    );
    render(L2);

    const video = await screen.findByLabelText("Video: Variables");
    expect(video).toHaveAttribute(
      "src",
      `https://api.test/files/${VIDEO}/signed-content?signature=s`,
    );
    expect(video.querySelector("track")).toHaveAttribute(
      "src",
      `https://api.test/files/${CAPTIONS}/signed-content?signature=s`,
    );
  });

  it("opens an interactive lesson's exercise, listing it only once", async () => {
    lessonWith({
      contentType: "interactive",
      content: "Use `%` to test divisibility.",
      payload: { kind: "exercise", exerciseId: EXERCISE },
    });
    const fizzBuzz = {
      id: EXERCISE,
      title: "FizzBuzz",
      exerciseType: "coding",
      difficulty: "beginner",
      maxScore: 20,
      description: null,
    };
    api.learning.exercise.mockImplementation(() =>
      ok({ ...fizzBuzz, languages: [], files: [] }),
    );
    api.learning.exercises.mockImplementation(() =>
      Promise.resolve({
        success: true,
        data: [{ ...fizzBuzz, languages: [], progress: null }],
        meta: {},
      }),
    );
    render(L2);

    expect(
      await screen.findByRole("link", { name: /Open in IDE/ }),
    ).toHaveAttribute("href", `/learn/exercises/${EXERCISE}`);
    expect(screen.getByText("FizzBuzz")).toBeInTheDocument();
    expect(screen.queryByRole("region", { name: "Practice" })).toBeNull();
    expect(screen.getByText("10 min practice")).toBeInTheDocument();
  });

  it("embeds a playground in a sandbox, with a link to open it", async () => {
    lessonWith({
      contentType: "interactive",
      content: "Change the array.",
      payload: {
        kind: "embed",
        provider: "stackblitz",
        url: "https://stackblitz.com/edit/js",
        height: 400,
      },
    });
    render(L2);

    const frame = await screen.findByTitle("Playground: Variables");
    expect(frame).toHaveAttribute(
      "src",
      "https://stackblitz.com/edit/js?embed=1",
    );
    expect(frame).toHaveAttribute("sandbox");
    expect(
      screen.getByRole("link", { name: /Open in StackBlitz/ }),
    ).toHaveAttribute("href", "https://stackblitz.com/edit/js");
  });
});
