import { useImperativeHandle } from "react";
import { fireEvent, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { CodeEditorProps } from "@/app/components/ui/types/code-editor";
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
  submissions: { list: vi.fn() },
}));
vi.mock("@/app/lib/api", () => ({ default: api }));

const format = vi.hoisted(() => vi.fn());

// Monaco needs a real browser; the stand-in exposes what the IDE passes it.
vi.mock("@/app/components/ui/code-editor", () => ({
  CodeEditor: ({ ref, ...props }: CodeEditorProps) => {
    useImperativeHandle(ref, () => ({
      format: () => format(props),
      focus: () => {},
      revealPosition: () => {},
    }));
    return (
      <textarea
        aria-label={props["aria-label"]}
        data-language={props.language}
        data-font-size={props.fontSize}
        data-word-wrap={String(props.wordWrap)}
        value={props.value}
        readOnly={props.readOnly}
        onChange={(event) => props.onChange?.(event.target.value)}
      />
    );
  },
}));
vi.mock("@/app/components/layout/ThemeToggle", () => ({
  ThemeToggle: () => null,
}));
vi.mock("@/app/components/layout/UserMenu", () => ({ UserMenu: () => null }));

const language = (
  id: string,
  name: string,
  version: string,
  isDefault = false,
) => ({
  id,
  isDefault,
  executionProfile: {
    language: name,
    languageVersion: version,
    runtimeType: name === "javascript" ? "browser" : "container",
  },
});

const exercise = {
  ...browserExercise([]),
  languages: [
    language("l1", "javascript", "ES2022", true),
    language("l2", "python", "3.12"),
  ],
  files: [
    exerciseFile("main.js", { isEntryPoint: true, exerciseLanguageId: "l1" }),
    exerciseFile("README.md", { isReadOnly: true }),
    exerciseFile("main.py", { isEntryPoint: true, exerciseLanguageId: "l2" }),
  ],
} as unknown as IExerciseDetail;

const render = () => renderWithRouter(<ExerciseIde exercise={exercise} />);

describe("Exercise editor", () => {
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
    format.mockResolvedValue(true);
  });

  it("switches language, keeping each language's code", async () => {
    const user = userEvent.setup();
    const { unmount } = render();

    await user.type(
      screen.getByRole("textbox", { name: "Editor for main.js" }),
      "!",
    );
    await user.selectOptions(
      screen.getByRole("combobox", { name: "Language" }),
      "Python 3.12",
    );

    const python = screen.getByRole("textbox", { name: "Editor for main.py" });
    expect(python).toHaveAttribute("data-language", "python");
    expect(
      screen.queryByRole("tab", { name: /main\.js/ }),
    ).not.toBeInTheDocument();

    await user.selectOptions(
      screen.getByRole("combobox", { name: "Language" }),
      "JavaScript ES2022",
    );
    expect(
      screen.getByRole("textbox", { name: "Editor for main.js" }),
    ).toHaveValue("// main.js!");

    await user.selectOptions(
      screen.getByRole("combobox", { name: "Language" }),
      "Python 3.12",
    );
    unmount();
    render();
    expect(
      screen.getByRole("textbox", { name: "Editor for main.py" }),
    ).toBeInTheDocument();
    expect(localStorage.getItem(`exercise-language:${EXERCISE_ID}`)).toBe("l2");
  });

  it("formats JavaScript and Python, but not read-only files", async () => {
    const user = userEvent.setup();
    render();

    await user.click(screen.getByRole("button", { name: "Format file" }));
    expect(format).toHaveBeenCalledOnce();

    await user.click(screen.getByRole("tab", { name: /README\.md/ }));
    expect(screen.getByRole("button", { name: "Format file" })).toBeDisabled();

    await user.selectOptions(
      screen.getByRole("combobox", { name: "Language" }),
      "Python 3.12",
    );
    await user.click(screen.getByRole("tab", { name: /main\.py/ }));
    await user.click(screen.getByRole("button", { name: "Format file" }));
    expect(format).toHaveBeenCalledTimes(2);
  });

  it("says why a file couldn't be formatted", async () => {
    format.mockImplementation(async (props: CodeEditorProps) => {
      props.onFormatFailure?.("syntax");
      return true;
    });
    const user = userEvent.setup();
    render();

    await user.click(screen.getByRole("button", { name: "Format file" }));

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Fix any syntax errors in this file",
    );

    format.mockResolvedValue(true);
    await user.click(screen.getByRole("button", { name: "Format file" }));
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("applies and remembers the font size and line wrapping", async () => {
    const user = userEvent.setup();
    render();
    const editor = screen.getByRole("textbox", { name: "Editor for main.js" });
    expect(editor).toHaveAttribute("data-font-size", "14");

    await user.click(screen.getByRole("button", { name: "Editor settings" }));
    await user.click(screen.getByRole("menuitemradio", { name: "Large" }));
    await user.click(screen.getByRole("button", { name: "Editor settings" }));
    await user.click(
      screen.getByRole("menuitemcheckbox", { name: "Wrap long lines" }),
    );

    expect(editor).toHaveAttribute("data-font-size", "16");
    expect(editor).toHaveAttribute("data-word-wrap", "true");
    expect(JSON.parse(localStorage.getItem("editor-settings")!)).toEqual({
      fontSize: 16,
      wordWrap: true,
    });
  });

  it("lists the keyboard shortcuts", async () => {
    const user = userEvent.setup();
    render();

    await user.click(
      screen.getByRole("button", { name: "Keyboard shortcuts" }),
    );
    const dialog = screen.getByRole("dialog", { name: "Keyboard shortcuts" });

    const run = within(dialog).getByText("Run code").nextElementSibling!;
    expect(run).toHaveTextContent(/(Ctrl|⌘)Enter/);
    expect(within(dialog).getByText(/saves as you type/)).toBeInTheDocument();
  });

  it("keeps Ctrl/⌘ + S from opening the browser's save dialog", () => {
    render();

    const notPrevented = fireEvent.keyDown(window, { key: "s", ctrlKey: true });

    expect(notPrevented).toBe(false);
  });
});
