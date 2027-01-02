import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { RequireContentAccess } from "@/app/components/manage/RequireContentAccess";
import { NotificationProvider } from "@/app/context/notificationContext";
import { renderRoutes } from "@/test/render";
import { ManageExercise } from "./ManageExercise";
import { ManageExercises } from "./ManageExercises";

const api = vi.hoisted(() => ({
  learning: {
    learningPaths: vi.fn(),
    learningPath: vi.fn(),
    course: vi.fn(),
    module: vi.fn(),
    moduleLessons: vi.fn(),
    exercises: vi.fn(),
  },
  content: { exercises: { create: vi.fn() } },
}));
vi.mock("@/app/lib/api", () => ({ default: api }));
vi.mock("@/app/context/auth", () => ({
  useAuth: () => ({ user: { id: "u1", permissions: ["academy"] } }),
}));

const PATH = "00000000-0000-4000-8000-0000000000a1";
const COURSE = "00000000-0000-4000-8000-0000000000b1";
const MODULE = "00000000-0000-4000-8000-0000000000d1";
const EXERCISE = "00000000-0000-4000-8000-0000000000f1";
const ok = <T,>(data: T) => ({ success: true, data });
const list = <T,>(data: T[]) => ({
  success: true,
  data,
  meta: { page: 1, limit: 20, total: data.length, hasNext: false },
});

const row = {
  id: EXERCISE,
  title: "Sum two numbers",
  status: "draft",
  visibility: "contest_only",
  lessonId: null,
  languages: [{ id: "l1", language: "python" }],
  module: {
    id: MODULE,
    title: "Basics",
    course: { id: COURSE, title: "Foundations" },
  },
};

const render = (url = "/learn/manage/exercises") =>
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
          { path: "exercises", element: <ManageExercises /> },
          { path: "exercises/new", element: <ManageExercise /> },
          { path: "exercises/:exerciseId", element: null },
        ],
      },
    ],
    url,
  );

beforeEach(() => {
  vi.clearAllMocks();
  api.learning.exercises.mockResolvedValue(list([row]));
  api.learning.learningPaths.mockResolvedValue(
    list([{ id: PATH, title: "Python path" }]),
  );
  api.learning.learningPath.mockResolvedValue(
    ok({ id: PATH, courses: [{ id: COURSE, title: "Foundations" }] }),
  );
  api.learning.course.mockResolvedValue(
    ok({
      id: COURSE,
      title: "Foundations",
      modules: [{ id: MODULE, title: "Basics" }],
    }),
  );
  api.learning.module.mockResolvedValue(
    ok({ id: MODULE, courseId: COURSE, title: "Basics" }),
  );
  api.learning.moduleLessons.mockResolvedValue([]);
});

describe("exercise list management", () => {
  it("lists every exercise with where it sits, and filters on the backend", async () => {
    render();

    const table = await screen.findByRole("table");
    expect(
      await within(table).findByRole("link", { name: "Sum two numbers" }),
    ).toHaveAttribute("href", `/learn/manage/exercises/${EXERCISE}`);
    expect(within(table).getByText("Basics")).toBeInTheDocument();
    expect(within(table).getByText("Contests only")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Exercises" })).toHaveAttribute(
      "aria-current",
      "page",
    );

    await userEvent.selectOptions(screen.getByLabelText("Status"), "draft");
    await userEvent.selectOptions(
      screen.getByLabelText("Appears in"),
      "contest_only",
    );
    await waitFor(() =>
      expect(api.learning.exercises).toHaveBeenLastCalledWith(
        expect.objectContaining({
          status: "draft",
          visibility: "contest_only",
          page: 1,
        }),
        expect.anything(),
      ),
    );
  });

  it("asks for the module of a new exercise, and cancelling leads back to the list", async () => {
    const { router } = render();
    await userEvent.click(
      await screen.findByRole("button", { name: "New exercise" }),
    );
    const dialog = await screen.findByRole("dialog");
    const choose = async (label: RegExp, option: string) => {
      await within(dialog).findByRole("option", { name: option });
      await userEvent.selectOptions(
        within(dialog).getByLabelText(label),
        option,
      );
    };

    await choose(/Learning path/, "Python path");
    await choose(/Course/, "Foundations");
    await within(dialog).findByRole("option", { name: "Basics" });
    await userEvent.click(
      within(dialog).getByRole("button", { name: "Continue" }),
    );
    expect(within(dialog).getByText("Choose a module.")).toBeInTheDocument();

    await choose(/Module/, "Basics");
    await userEvent.click(
      within(dialog).getByRole("button", { name: "Continue" }),
    );
    await waitFor(() =>
      expect(router.state.location.search).toBe(`?module=${MODULE}`),
    );

    await userEvent.click(
      await screen.findByRole("button", { name: "Cancel" }),
    );
    expect(router.state.location.pathname).toBe("/learn/manage/exercises");
  });

  it("says so when a course has no modules", async () => {
    api.learning.course.mockResolvedValue(ok({ id: COURSE, modules: [] }));
    render();
    await userEvent.click(
      await screen.findByRole("button", { name: "New exercise" }),
    );
    await screen.findByRole("option", { name: "Python path" });
    await userEvent.selectOptions(screen.getByLabelText(/Learning path/), PATH);
    await screen.findByRole("option", { name: "Foundations" });
    await userEvent.selectOptions(screen.getByLabelText(/Course/), COURSE);

    expect(
      await screen.findByText(/This course has no modules yet/),
    ).toBeInTheDocument();
  });

  it("lets the page and its size be chosen, and comes back to them", async () => {
    api.learning.exercises.mockResolvedValue({
      ...list([row]),
      meta: { page: 1, limit: 20, total: 90, hasNext: true },
    });
    const { router } = render("/learn/manage/exercises?status=draft");

    await userEvent.click(await screen.findByRole("button", { name: "3" }));
    expect(router.state.location.search).toBe("?status=draft&page=3");

    await userEvent.click(
      await screen.findByRole("button", { name: "Items per page: 20" }),
    );
    await userEvent.click(
      await screen.findByRole("menuitemradio", { name: "50 rows" }),
    );
    expect(router.state.location.search).toBe("?status=draft&size=50");
    await waitFor(() =>
      expect(api.learning.exercises).toHaveBeenLastCalledWith(
        expect.objectContaining({ page: 1, limit: 50, status: "draft" }),
        expect.anything(),
      ),
    );

    await userEvent.click(await screen.findByRole("button", { name: "2" }));
    const [link] = await screen.findAllByRole("link", {
      name: "Sum two numbers",
    });
    await userEvent.click(link);
    expect(router.state.location.state).toEqual({
      exercisesUrl: "/learn/manage/exercises?status=draft&page=2&size=50",
    });
  });

  it("offers a way back from a page past the end", async () => {
    api.learning.exercises.mockResolvedValue({
      ...list([]),
      meta: { page: 9, limit: 20, total: 3, hasNext: false },
    });
    const { router } = render("/learn/manage/exercises?page=9&size=7");

    await userEvent.click(
      await screen.findByRole("button", { name: "Go to the first page" }),
    );
    expect(router.state.location.search).toBe("");
    expect(api.learning.exercises).toHaveBeenCalledWith(
      expect.objectContaining({ page: 9, limit: 20 }),
      expect.anything(),
    );
  });
});
