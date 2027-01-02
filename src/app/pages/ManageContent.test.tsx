import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { RequireContentAccess } from "@/app/components/manage/RequireContentAccess";
import { NotificationProvider } from "@/app/context/notificationContext";
import { renderRoutes } from "@/test/render";
import { ManageCourse } from "./ManageCourse";
import { ManageLesson } from "./ManageLesson";
import { ManagePath } from "./ManagePath";
import { ManagePaths } from "./ManagePaths";

const api = vi.hoisted(() => {
  const writer = () => ({ create: vi.fn(), update: vi.fn(), remove: vi.fn() });
  return {
    learning: {
      learningPaths: vi.fn(),
      learningPath: vi.fn(),
      course: vi.fn(),
      module: vi.fn(),
      moduleLessons: vi.fn(),
      lesson: vi.fn(),
      exercises: vi.fn(),
    },
    content: {
      paths: writer(),
      courses: writer(),
      modules: writer(),
      lessons: writer(),
    },
  };
});
vi.mock("@/app/lib/api", () => ({ default: api }));

const auth = vi.hoisted(() => ({ permissions: ["academy"] as string[] }));
vi.mock("@/app/context/auth", () => ({
  useAuth: () => ({ user: { id: "u1", permissions: auth.permissions } }),
}));

const PATH = "00000000-0000-4000-8000-0000000000a1";
const COURSE_A = "00000000-0000-4000-8000-0000000000b1";
const COURSE_B = "00000000-0000-4000-8000-0000000000b2";
const MODULE = "00000000-0000-4000-8000-0000000000d1";
const LESSON = "00000000-0000-4000-8000-0000000000e1";
const stamp = {
  createdAt: "2027-01-01T00:00:00Z",
  updatedAt: "2027-01-01T00:00:00Z",
};
const ok = <T,>(data: T) => ({ success: true, data });

const path: ILearningPath = {
  id: PATH,
  ...stamp,
  title: "Python Programming",
  description: "From zero to scripts.",
  difficulty: "beginner",
  status: "draft",
};
const course = (id: string, title: string, position: number): ICourse => ({
  id,
  ...stamp,
  learningPathId: PATH,
  title,
  description: null,
  position,
  status: "published",
});
const module: IModule = {
  id: MODULE,
  ...stamp,
  courseId: COURSE_A,
  title: "Basics",
  description: null,
  position: 0,
};
const lesson: ILesson = {
  id: LESSON,
  ...stamp,
  moduleId: MODULE,
  title: "Variables",
  contentType: "markdown",
  position: 0,
  estimatedDuration: 10,
  content: "# Variables",
  payload: null,
};

const render = (url: string) =>
  renderRoutes(
    [
      {
        path: "/learn/manage",
        element: (
          <NotificationProvider>
            <RequireContentAccess />
          </NotificationProvider>
        ),
        children: [
          { index: true, element: <ManagePaths /> },
          { path: "paths/:pathId", element: <ManagePath /> },
          { path: "courses/:courseId", element: <ManageCourse /> },
          { path: "lessons/new", element: <ManageLesson /> },
          { path: "lessons/:lessonId", element: <ManageLesson /> },
        ],
      },
    ],
    url,
  );

beforeEach(() => {
  vi.clearAllMocks();
  auth.permissions = ["academy"];
  api.learning.learningPaths.mockResolvedValue({
    success: true,
    data: [path],
    meta: { page: 1, limit: 20, total: 1, totalPages: 1, hasNext: false },
  });
  api.learning.learningPath.mockResolvedValue(
    ok({
      ...path,
      courses: [
        course(COURSE_A, "Foundations", 0),
        course(COURSE_B, "Scripting", 1),
      ],
    }),
  );
  api.learning.course.mockResolvedValue(
    ok({ ...course(COURSE_A, "Foundations", 0), modules: [module] }),
  );
  api.learning.module.mockResolvedValue(ok(module));
  api.learning.moduleLessons.mockResolvedValue([lesson]);
  api.learning.lesson.mockResolvedValue(ok(lesson));
  api.learning.exercises.mockResolvedValue({
    success: true,
    data: [],
    meta: {},
  });
  for (const writer of Object.values(api.content)) {
    writer.update.mockResolvedValue(ok({}));
    writer.remove.mockResolvedValue(undefined);
  }
});

describe("content management", () => {
  it("is closed to users without the academy permission", async () => {
    auth.permissions = [];
    render("/learn/manage");

    expect(
      await screen.findByText("You don't have access to this area"),
    ).toBeInTheDocument();
    expect(api.learning.learningPaths).not.toHaveBeenCalled();
  });

  it("lists paths with their status, and creates one as a draft", async () => {
    api.content.paths.create.mockResolvedValue(ok({ ...path, id: PATH }));
    const { router } = render("/learn/manage");

    expect(
      (await screen.findAllByText("Python Programming"))[0],
    ).toBeInTheDocument();
    expect(screen.getAllByText("Draft")[0]).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "New path" }));
    const dialog = await screen.findByRole("dialog");
    await userEvent.click(
      within(dialog).getByRole("button", { name: "Create path" }),
    );
    expect(
      await within(dialog).findByText("Give it a title."),
    ).toBeInTheDocument();

    await userEvent.type(within(dialog).getByLabelText(/Title/), "Rust");
    await userEvent.click(
      within(dialog).getByRole("button", { name: "Create path" }),
    );

    await waitFor(() =>
      expect(api.content.paths.create).toHaveBeenCalledWith({
        title: "Rust",
        description: "",
        difficulty: "beginner",
        status: "draft",
      }),
    );
    await waitFor(() =>
      expect(router.state.location.pathname).toBe(
        `/learn/manage/paths/${PATH}`,
      ),
    );
  });

  it("filters paths by status on the backend", async () => {
    render("/learn/manage");
    await screen.findAllByText("Python Programming");

    await userEvent.selectOptions(screen.getByLabelText("Status"), "archived");

    await waitFor(() =>
      expect(api.learning.learningPaths).toHaveBeenLastCalledWith(
        expect.objectContaining({ status: "archived", page: 1 }),
        expect.anything(),
      ),
    );
  });

  it("publishes a path and reorders its courses", async () => {
    render(`/learn/manage/paths/${PATH}`);
    const courses = await screen.findByRole("list", { name: "Courses" });
    expect(
      within(courses)
        .getAllByRole("listitem")
        .map((li) => li.getAttribute("aria-label")),
    ).toEqual(["Foundations", "Scripting"]);

    await userEvent.click(screen.getByRole("button", { name: "Publish" }));
    await waitFor(() =>
      expect(api.content.paths.update).toHaveBeenCalledWith(PATH, {
        status: "published",
      }),
    );

    await userEvent.click(
      screen.getByRole("button", { name: "Move Foundations down" }),
    );
    await waitFor(() =>
      expect(api.content.courses.update).toHaveBeenCalledTimes(2),
    );
    expect(api.content.courses.update).toHaveBeenCalledWith(COURSE_B, {
      position: 0,
    });
    expect(api.content.courses.update).toHaveBeenCalledWith(COURSE_A, {
      position: 1,
    });
    expect(
      screen.getByRole("button", { name: "Move Foundations up" }),
    ).toBeDisabled();
  });

  it("adds a course at the end of the path", async () => {
    api.content.courses.create.mockResolvedValue(
      ok(course(COURSE_B, "Testing", 2)),
    );
    render(`/learn/manage/paths/${PATH}`);
    await screen.findByRole("list", { name: "Courses" });

    await userEvent.click(screen.getByRole("button", { name: "New course" }));
    const dialog = await screen.findByRole("dialog");
    await userEvent.type(within(dialog).getByLabelText(/Title/), "Testing");
    await userEvent.click(
      within(dialog).getByRole("button", { name: "Create course" }),
    );

    await waitFor(() =>
      expect(api.content.courses.create).toHaveBeenCalledWith({
        title: "Testing",
        description: "",
        status: "draft",
        learningPathId: PATH,
        position: 2,
      }),
    );
  });

  it("deletes a path only once confirmed, then returns to the list", async () => {
    const { router } = render(`/learn/manage/paths/${PATH}`);
    await userEvent.click(
      await screen.findByRole("button", { name: "Delete Python Programming" }),
    );
    const confirm = await screen.findByRole("alertdialog");
    expect(confirm).toHaveTextContent(/enrollments and progress/);
    expect(api.content.paths.remove).not.toHaveBeenCalled();

    await userEvent.click(
      within(confirm).getByRole("button", { name: "Delete" }),
    );

    await waitFor(() =>
      expect(api.content.paths.remove).toHaveBeenCalledWith(PATH),
    );
    await waitFor(() =>
      expect(router.state.location.pathname).toBe("/learn/manage"),
    );
  });

  it("shows a course's modules with their lessons", async () => {
    render(`/learn/manage/courses/${COURSE_A}`);

    const modules = await screen.findByRole("list", { name: "Modules" });
    expect(
      within(modules).getByRole("heading", { name: "Basics" }),
    ).toBeInTheDocument();
    const lessons = await screen.findByRole("list", {
      name: "Lessons of Basics",
    });
    expect(
      within(lessons).getByRole("link", { name: "Variables" }),
    ).toHaveAttribute("href", `/learn/manage/lessons/${LESSON}`);
    expect(screen.getByRole("link", { name: "New lesson" })).toHaveAttribute(
      "href",
      `/learn/manage/lessons/new?module=${MODULE}`,
    );
  });

  it("writes a new lesson at the end of its module", async () => {
    api.content.lessons.create.mockResolvedValue(ok({ ...lesson, id: LESSON }));
    const { router } = render(`/learn/manage/lessons/new?module=${MODULE}`);

    await userEvent.type(await screen.findByLabelText(/Title/), "Loops");
    expect(
      screen.queryByRole("navigation", { name: "Manage" }),
    ).not.toBeInTheDocument();
    await userEvent.type(screen.getByLabelText("Content"), "Repeat things.");
    await userEvent.click(
      screen.getByRole("button", { name: "Create lesson" }),
    );

    await waitFor(() =>
      expect(api.content.lessons.create).toHaveBeenCalledWith({
        title: "Loops",
        content: "Repeat things.",
        contentType: "markdown",
        payload: null,
        estimatedDuration: null,
        moduleId: MODULE,
        position: 1,
      }),
    );
    await waitFor(() =>
      expect(router.state.location.pathname).toBe(
        `/learn/manage/lessons/${LESSON}`,
      ),
    );
  });

  it("checks a video link before saving, as the backend would", async () => {
    render(`/learn/manage/lessons/${LESSON}`);

    await userEvent.selectOptions(
      await screen.findByLabelText("Content type"),
      "video",
    );
    await userEvent.type(
      screen.getByLabelText(/Video link/),
      "https://example.com/v",
    );
    await userEvent.click(screen.getByRole("button", { name: "Save changes" }));

    expect(
      await screen.findByText("Enter an https link on youtube."),
    ).toBeInTheDocument();
    expect(api.content.lessons.update).not.toHaveBeenCalled();
  });

  it("asks before discarding unsaved changes", async () => {
    const { router } = render(`/learn/manage/lessons/${LESSON}`);

    await userEvent.type(
      await screen.findByLabelText(/Title/),
      " and constants",
    );
    await userEvent.click(screen.getByRole("button", { name: "Cancel" }));

    const confirm = await screen.findByRole("alertdialog");
    await userEvent.click(
      within(confirm).getByRole("button", { name: "Discard changes" }),
    );
    await waitFor(() =>
      expect(router.state.location.pathname).toBe(
        `/learn/manage/courses/${COURSE_A}`,
      ),
    );
  });
});
