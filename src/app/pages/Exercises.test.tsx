import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderRoutes } from "@/test/render";
import { Exercises } from "./Exercises";

const api = vi.hoisted(() => ({
  learning: {
    exercises: vi.fn(),
    exerciseLanguages: vi.fn(),
    learningPaths: vi.fn(),
  },
}));
vi.mock("@/app/lib/api", () => ({ default: api }));

const uuid = (n: number) =>
  `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const ok = <T,>(data: T) => Promise.resolve({ success: true, data });
const [FIZZ, SUM, PATH] = [uuid(1), uuid(2), uuid(3)];

const exercise = (id: string, title: string, overrides = {}) => ({
  id,
  title,
  description: `${title} description`,
  difficulty: "beginner",
  exerciseType: "coding",
  maxScore: 20,
  languages: [],
  progress: null,
  module: {
    id: uuid(10),
    title: "Functions and logic",
    course: {
      id: uuid(11),
      title: "JavaScript Essentials",
      learningPath: { id: PATH, title: "Frontend Foundations" },
    },
  },
  ...overrides,
});
const listOf = (data: unknown[], meta = {}) =>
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
      ...meta,
    },
  });

const render = (url = "/learn/exercises") =>
  renderRoutes([{ path: "/learn/exercises", element: <Exercises /> }], url);

describe("Exercises", () => {
  beforeEach(() => {
    api.learning.exercises.mockImplementation(() =>
      listOf([
        exercise(FIZZ, "FizzBuzz", {
          languages: [{ language: "javascript" }, { language: "JavaScript" }],
          progress: { status: "passed", attempts: 2, bestScore: 20 },
        }),
        exercise(SUM, "Sum of two numbers", {
          difficulty: "intermediate",
          exerciseType: "debugging",
          maxScore: 10,
          languages: [{ language: "python" }],
        }),
      ]),
    );
    api.learning.exerciseLanguages.mockImplementation(() =>
      ok([
        { language: "javascript", exerciseCount: 6 },
        { language: "python", exerciseCount: 5 },
      ]),
    );
    api.learning.learningPaths.mockImplementation(() =>
      listOf([{ id: PATH, title: "Frontend Foundations" }]),
    );
  });

  it("lists each exercise with where it sits, its level, type, marks, languages and status", async () => {
    render();

    const fizz = (await screen.findByText("FizzBuzz")).closest(
      "li",
    ) as HTMLElement;
    expect(
      within(fizz).getByText(
        "Frontend Foundations › JavaScript Essentials › Functions and logic",
      ),
    ).toBeInTheDocument();
    expect(within(fizz).getByText("beginner")).toBeInTheDocument();
    expect(within(fizz).getByText("coding")).toBeInTheDocument();
    expect(within(fizz).getByText(/20 marks/)).toBeInTheDocument();
    expect(within(fizz).getByText("JavaScript")).toBeInTheDocument();
    expect(within(fizz).getByText("Passed")).toBeInTheDocument();
    expect(within(fizz).getByText("Best 20/20")).toBeInTheDocument();
    expect(
      within(fizz).getByRole("link", { name: /Open in IDE/ }),
    ).toHaveAttribute("href", `/learn/exercises/${FIZZ}`);

    const sum = screen
      .getByText("Sum of two numbers")
      .closest("li") as HTMLElement;
    expect(within(sum).getByText("Python")).toBeInTheDocument();
    expect(within(sum).queryByText("Passed")).toBeNull();
    expect(screen.getByText("2 exercises")).toBeInTheDocument();
  });

  it("sorts by course order unless asked otherwise", async () => {
    render();

    await screen.findByText("FizzBuzz");
    expect(api.learning.exercises).toHaveBeenLastCalledWith(
      { page: 1, limit: 12, sort: "curriculum" },
      expect.anything(),
    );
    expect(screen.getByLabelText("Sort by")).toHaveValue("curriculum");
  });

  it("reads every filter from the URL and sends it to the backend", async () => {
    render(
      `/learn/exercises?q=fizz&path=${PATH}&language=python&progress=not_started&difficulty=beginner&type=coding&sort=marks&page=2`,
    );

    expect(await screen.findByText("FizzBuzz")).toBeInTheDocument();
    expect(api.learning.exercises).toHaveBeenLastCalledWith(
      {
        page: 2,
        limit: 12,
        orderBy: "maxScore",
        orderType: "desc",
        search: "fizz",
        learningPathId: PATH,
        language: ["python"],
        progress: "not_started",
        difficulty: "beginner",
        exerciseType: "coding",
      },
      expect.anything(),
    );
    expect(screen.getByLabelText("Search exercises")).toHaveValue("fizz");
    expect(
      await screen.findByRole("option", { name: "Python" }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText("Language")).toHaveValue("python");
    expect(screen.getByLabelText("Your progress")).toHaveValue("not_started");
  });

  it("ignores filter values the backend would reject", async () => {
    render(
      "/learn/exercises?path=nope&difficulty=expert&type=quiz&progress=done&sort=random&page=-3",
    );

    expect(await screen.findByText("FizzBuzz")).toBeInTheDocument();
    expect(api.learning.exercises).toHaveBeenLastCalledWith(
      { page: 1, limit: 12, sort: "curriculum" },
      expect.anything(),
    );
  });

  it("filters by language and progress, going back to the first page", async () => {
    const { router } = render("/learn/exercises?page=3");
    await screen.findByText("FizzBuzz");

    await userEvent.selectOptions(
      screen.getByLabelText("Language"),
      await screen.findByRole("option", { name: "Python" }),
    );
    expect(router.state.location.search).toBe("?language=python");
    await userEvent.selectOptions(
      screen.getByLabelText("Your progress"),
      "passed",
    );
    expect(router.state.location.search).toBe(
      "?language=python&progress=passed",
    );
    expect(api.learning.exercises).toHaveBeenLastCalledWith(
      expect.objectContaining({
        page: 1,
        language: ["python"],
        progress: "passed",
      }),
      expect.anything(),
    );
  });

  it("pages through the results", async () => {
    api.learning.exercises.mockImplementation(() =>
      listOf([exercise(FIZZ, "FizzBuzz")], { total: 30, totalPages: 3 }),
    );
    const { router } = render();

    await userEvent.click(
      await screen.findByRole("button", { name: "Next page" }),
    );
    expect(router.state.location.search).toBe("?page=2");
  });

  it("offers to clear filters when nothing matches, keeping the sort", async () => {
    api.learning.exercises.mockImplementation(() => listOf([]));
    const { router } = render(
      "/learn/exercises?progress=passed&language=python&sort=title",
    );

    await userEvent.click(
      await screen.findByRole("button", { name: "Clear filters" }),
    );
    expect(router.state.location.search).toBe("?sort=title");
  });

  it("says when there are no exercises at all", async () => {
    api.learning.exercises.mockImplementation(() => listOf([]));
    render();

    expect(await screen.findByText("No exercises yet")).toBeInTheDocument();
  });
});
