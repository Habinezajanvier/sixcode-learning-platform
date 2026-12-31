import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  browserExercise,
  COURSE_ID,
  exerciseFile,
  MODULE_ID,
} from "@/test/exercise";
import { renderWithRouter } from "@/test/render";
import { ExerciseIde } from "./ExerciseIde";

const api = vi.hoisted(() => ({
  learning: { module: vi.fn(), exercises: vi.fn() },
  progress: { exercises: vi.fn() },
  submissions: { list: vi.fn() },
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

const exercise = browserExercise([
  exerciseFile("main.js", { isEntryPoint: true }),
  exerciseFile("util.js"),
  exerciseFile("README.md", { isReadOnly: true }),
]);

const render = () => renderWithRouter(<ExerciseIde exercise={exercise} />);
const explorer = () => screen.getByRole("navigation", { name: "Files" });

async function createFile(
  user: ReturnType<typeof userEvent.setup>,
  path: string,
) {
  await user.click(
    within(explorer()).getByRole("button", { name: "New file" }),
  );
  const dialog = screen.getByRole("dialog", { name: "New file" });
  await user.type(within(dialog).getByLabelText(/File path/), path);
  await user.click(within(dialog).getByRole("button", { name: "Create file" }));
}

describe("Exercise files", () => {
  beforeEach(() => {
    api.learning.module.mockResolvedValue({
      success: true,
      data: { id: MODULE_ID, title: "Loops", courseId: COURSE_ID },
    });
    api.learning.exercises.mockResolvedValue({
      success: true,
      data: [],
      meta: { page: 1, hasNext: false },
    });
    api.progress.exercises.mockResolvedValue({ success: true, data: [] });
    api.submissions.list.mockResolvedValue({
      success: true,
      data: [],
      meta: {},
    });
  });

  it("creates a file in a folder and opens it", async () => {
    const user = userEvent.setup();
    render();

    await createFile(user, "src/helpers.js");

    expect(
      screen.getByRole("textbox", { name: "Editor for src/helpers.js" }),
    ).toHaveValue("");
    expect(
      within(explorer()).getByRole("button", { name: "src", expanded: true }),
    ).toBeInTheDocument();
    expect(
      within(explorer()).getByRole("button", { name: "helpers.js" }),
    ).toHaveAttribute("aria-current", "true");
  });

  it("refuses a path that's taken or leaves the project", async () => {
    const user = userEvent.setup();
    render();

    await createFile(user, "./util.js");
    const dialog = screen.getByRole("dialog", { name: "New file" });
    expect(dialog).toHaveTextContent("A file with this path already exists.");

    const input = within(dialog).getByLabelText(/File path/);
    await user.clear(input);
    await user.type(input, "../outside.js");
    await user.click(
      within(dialog).getByRole("button", { name: "Create file" }),
    );
    expect(dialog).toHaveTextContent("Use a path inside the project.");
  });

  it("renames a file, keeping its code", async () => {
    const user = userEvent.setup();
    render();
    await user.click(
      within(explorer()).getByRole("button", { name: "util.js" }),
    );
    await user.type(
      screen.getByRole("textbox", { name: "Editor for util.js" }),
      "!",
    );

    await user.click(
      within(explorer()).getByRole("button", { name: "Rename util.js" }),
    );
    const dialog = screen.getByRole("dialog", { name: "Rename util.js" });
    const input = within(dialog).getByLabelText(/File path/);
    await user.clear(input);
    await user.type(input, "lib/util.js");
    await user.click(within(dialog).getByRole("button", { name: "Rename" }));

    expect(
      screen.getByRole("textbox", { name: "Editor for lib/util.js" }),
    ).toHaveValue("// util.js!");
    expect(
      within(explorer()).queryByRole("button", { name: "Delete util.js" }),
    ).not.toBeInTheDocument();
  });

  it("deletes a file only after confirming", async () => {
    const user = userEvent.setup();
    render();

    await user.click(
      within(explorer()).getByRole("button", { name: "Delete util.js" }),
    );
    const dialog = screen.getByRole("alertdialog", { name: "Delete util.js?" });
    expect(dialog).toHaveTextContent("Restoring the starter code brings back");
    await user.click(
      within(dialog).getByRole("button", { name: "Delete file" }),
    );

    expect(
      within(explorer()).queryByRole("button", { name: "Delete util.js" }),
    ).not.toBeInTheDocument();
  });

  it("protects the entry point, required and read-only files", async () => {
    const user = userEvent.setup();
    render();

    for (const path of ["main.js", "README.md"]) {
      expect(
        within(explorer()).queryByRole("button", { name: `Rename ${path}` }),
      ).not.toBeInTheDocument();
      expect(
        within(explorer()).queryByRole("button", { name: `Delete ${path}` }),
      ).not.toBeInTheDocument();
    }

    await user.click(screen.getByRole("button", { name: "File actions" }));
    expect(
      screen.getByRole("menuitem", { name: /Rename main\.js/ }),
    ).toHaveAttribute("aria-disabled", "true");
    expect(
      screen.getByText(/Your program starts from this file/),
    ).toBeInTheDocument();
  });

  it("keeps added and deleted files after a reload, until the starter code is restored", async () => {
    const user = userEvent.setup();
    const { unmount } = render();
    await createFile(user, "notes.txt");
    await user.click(
      within(explorer()).getByRole("button", { name: "Delete util.js" }),
    );
    await user.click(screen.getByRole("button", { name: "Delete file" }));

    unmount();
    render();
    expect(
      within(explorer()).getByRole("button", { name: "Delete notes.txt" }),
    ).toBeInTheDocument();
    expect(
      within(explorer()).queryByRole("button", { name: "Delete util.js" }),
    ).not.toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: "Reset to starter code" }),
    );
    await user.click(screen.getByRole("button", { name: "Discard changes" }));
    expect(
      within(explorer()).queryByRole("button", { name: "Delete notes.txt" }),
    ).not.toBeInTheDocument();
    expect(
      within(explorer()).getByRole("button", { name: "util.js" }),
    ).toBeInTheDocument();
  });
});
