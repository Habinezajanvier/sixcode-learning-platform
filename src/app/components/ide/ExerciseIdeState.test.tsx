import { act, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  browserExercise,
  COURSE_ID,
  EXERCISE_ID,
  exerciseFile,
  MODULE_ID,
} from "@/test/exercise";
import { renderWithRouter } from "@/test/render";
import { ExerciseIde } from "./ExerciseIde";

const api = vi.hoisted(() => ({
  learning: { module: vi.fn(), exercises: vi.fn() },
  progress: { exercises: vi.fn() },
  submissions: { list: vi.fn(), get: vi.fn() },
}));
vi.mock("@/app/lib/api", () => ({ default: api }));

vi.mock("@/app/components/ui/code-editor", () => ({
  CodeEditor: (props: {
    value?: string;
    onChange?: (code: string) => void;
    "aria-label"?: string;
  }) => (
    <textarea
      aria-label={props["aria-label"]}
      value={props.value}
      onChange={(event) => props.onChange?.(event.target.value)}
    />
  ),
}));
vi.mock("@/app/components/layout/ThemeToggle", () => ({
  ThemeToggle: () => null,
}));
vi.mock("@/app/components/layout/UserMenu", () => ({ UserMenu: () => null }));

const DRAFT_KEY = `exercise-draft:${EXERCISE_ID}:l1`;
const OTHER_MODULE = "00000000-0000-4000-8000-000000000004";

const listItem = (
  id: string,
  title: string,
  moduleId: string,
  progress: IExerciseProgressSummary | null = null,
) => ({
  id,
  title,
  progress,
  module: { id: moduleId, title: moduleId === MODULE_ID ? "Loops" : "Arrays" },
});

const page = <T,>(data: T[], pageNumber = 1, hasNext = false) => ({
  success: true,
  data,
  meta: { page: pageNumber, total: 12, hasNext },
});

const submission = (attemptNumber: number, overrides = {}) => ({
  id: `s${attemptNumber}`,
  exerciseId: EXERCISE_ID,
  context: "practice",
  attemptNumber,
  status: "accepted",
  score: 10,
  maxScore: 10,
  passed: true,
  submittedAt: new Date().toISOString(),
  executionProfile: {
    id: "p",
    language: "javascript",
    languageVersion: "ES2022",
  },
  ...overrides,
});

/** What the browser sends this tab when another tab saves to localStorage. */
const saveInOtherTab = (newValue: string, key = DRAFT_KEY) =>
  window.dispatchEvent(
    new StorageEvent("storage", { key, newValue, storageArea: localStorage }),
  );

const render = () =>
  renderWithRouter(
    <ExerciseIde
      exercise={browserExercise([
        exerciseFile("main.js", { isEntryPoint: true }),
      ])}
    />,
  );

describe("ExerciseIde navigation and state", () => {
  beforeEach(() => {
    api.learning.module.mockResolvedValue({
      success: true,
      data: { id: MODULE_ID, title: "Loops", courseId: COURSE_ID },
    });
    api.progress.exercises.mockResolvedValue({ success: true, data: [] });
    api.learning.exercises.mockResolvedValue(
      page([
        listItem("e0", "Counting", MODULE_ID, {
          status: "passed",
          attempts: 1,
          bestScore: 10,
        }),
        listItem(EXERCISE_ID, "FizzBuzz", MODULE_ID),
        listItem("e2", "Sum an array", OTHER_MODULE),
      ]),
    );
    api.submissions.list.mockResolvedValue(page([]));
  });

  it("moves to the previous and next exercise of the course", async () => {
    render();

    const nav = await screen.findByRole("navigation", {
      name: "Course exercises",
    });
    expect(api.learning.exercises).toHaveBeenCalledWith(
      expect.objectContaining({ courseId: COURSE_ID, sort: "curriculum" }),
      expect.anything(),
    );
    expect(
      within(nav).getByRole("link", { name: "Previous exercise" }),
    ).toHaveAttribute("href", "/learn/exercises/e0");
    expect(
      within(nav).getByRole("link", { name: "Next exercise" }),
    ).toHaveAttribute("href", "/learn/exercises/e2");
  });

  it("switches to any exercise of the course, showing each one's status", async () => {
    const user = userEvent.setup();
    render();

    await user.click(
      await screen.findByRole("button", { name: "Exercise 2 of 3" }),
    );
    const menu = screen.getByRole("menu");

    expect(within(menu).getByText("Arrays")).toBeInTheDocument();
    const counting = within(menu).getByRole("menuitem", { name: /Counting/ });
    expect(counting).toHaveAttribute("href", "/learn/exercises/e0");
    expect(counting).toHaveTextContent("Passed");
    expect(
      within(menu).getByRole("menuitem", { name: /FizzBuzz/ }),
    ).toHaveAttribute("aria-current", "page");
  });

  it("restores saved work and can start over after confirming", async () => {
    localStorage.setItem(DRAFT_KEY, JSON.stringify({ "main.js": "saved();" }));
    const user = userEvent.setup();
    render();

    const editor = screen.getByRole("textbox", { name: "Editor for main.js" });
    expect(editor).toHaveValue("saved();");
    expect(
      screen.getByText("Picked up where you left off"),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Start over" }));
    await user.click(
      within(screen.getByRole("alertdialog")).getByRole("button", {
        name: "Discard changes",
      }),
    );

    expect(editor).toHaveValue("// main.js");
    expect(
      screen.queryByText("Picked up where you left off"),
    ).not.toBeInTheDocument();
  });

  it("takes in edits saved by another tab instead of overwriting them", async () => {
    const user = userEvent.setup();
    render();
    const editor = screen.getByRole("textbox", { name: "Editor for main.js" });

    act(() => saveInOtherTab(JSON.stringify({ "main.js": "fromOtherTab();" })));

    expect(editor).toHaveValue("fromOtherTab();");
    expect(screen.getByText("Updated from another tab")).toBeInTheDocument();

    await user.type(editor, "!");
    expect(JSON.parse(localStorage.getItem(DRAFT_KEY)!)).toEqual({
      files: { "main.js": "fromOtherTab();!" },
      deleted: [],
    });
  });

  it("ignores other entries and unreadable saves from other tabs", () => {
    render();
    const editor = screen.getByRole("textbox", { name: "Editor for main.js" });

    act(() => {
      saveInOtherTab(JSON.stringify({ "main.js": "other();" }), "other-key");
      saveInOtherTab("{not json");
    });

    expect(editor).toHaveValue("// main.js");
    expect(
      screen.queryByText("Updated from another tab"),
    ).not.toBeInTheDocument();
  });

  it("keeps an unreadable draft aside instead of overwriting it", async () => {
    localStorage.setItem(DRAFT_KEY, "{not json");
    const user = userEvent.setup();
    render();

    const editor = screen.getByRole("textbox", { name: "Editor for main.js" });
    expect(editor).toHaveValue("// main.js");
    await user.type(editor, "!");

    expect(localStorage.getItem(`${DRAFT_KEY}:unreadable`)).toBe("{not json");
  });

  it("warns when edits can't be saved in this browser", async () => {
    const setItem = Storage.prototype.setItem;
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(function (
      this: Storage,
      key: string,
      value: string,
    ) {
      if (key.startsWith("exercise-draft")) throw new Error("QuotaExceeded");
      setItem.call(this, key, value);
    });
    const user = userEvent.setup();
    render();

    await user.type(
      screen.getByRole("textbox", { name: "Editor for main.js" }),
      "x",
    );

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Your changes aren't being saved",
    );

    // Its edits exist only on screen, so another tab's save must not replace them.
    act(() => saveInOtherTab(JSON.stringify({ "main.js": "other();" })));
    expect(
      screen.getByRole("textbox", { name: "Editor for main.js" }),
    ).toHaveValue("// main.jsx");
    vi.restoreAllMocks();
  });

  it("lists past submissions, newest first, and loads older ones", async () => {
    // By page, since the workspace and the History tab both read the list.
    api.submissions.list.mockImplementation(async ({ page: number }) =>
      number === 1
        ? page(
            [
              submission(3, { status: "failed", score: null, passed: null }),
              submission(2, { status: "rejected", score: 4, passed: false }),
            ],
            1,
            true,
          )
        : page([submission(1)], 2),
    );
    const user = userEvent.setup();
    render();

    await user.click(screen.getByRole("tab", { name: "History" }));
    const list = await screen.findByRole("list", { name: "Submissions" });

    expect(api.submissions.list).toHaveBeenCalledWith(
      expect.objectContaining({ exerciseId: EXERCISE_ID, page: 1 }),
      expect.anything(),
    );
    const [third, second] = within(list).getAllByRole("listitem");
    expect(third).toHaveTextContent("Attempt 3");
    expect(third).toHaveTextContent("Couldn't be checked");
    expect(second).toHaveTextContent("4/10");
    expect(second).toHaveTextContent("Rejected");

    await user.click(
      screen.getByRole("button", { name: "Show older attempts" }),
    );

    expect(await within(list).findByText("Attempt 1")).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Show older attempts" }),
    ).not.toBeInTheDocument();
  });

  it("says when there are no submissions yet", async () => {
    const user = userEvent.setup();
    render();

    await user.click(screen.getByRole("tab", { name: "History" }));

    expect(await screen.findByText("No submissions yet")).toBeInTheDocument();
  });
});
