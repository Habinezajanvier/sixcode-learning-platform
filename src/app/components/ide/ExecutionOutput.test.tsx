import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useImperativeHandle } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  browserExercise as exercise,
  COURSE_ID,
  exerciseFile as file,
  MODULE_ID as MODULE,
} from "@/test/exercise";
import type { CodeEditorProps } from "@/app/components/ui/types/code-editor";
import { renderWithRouter } from "@/test/render";
import { ExerciseIde } from "./ExerciseIde";

const api = vi.hoisted(() => ({
  learning: { module: vi.fn(), exercises: vi.fn() },
  progress: { exercises: vi.fn() },
}));
vi.mock("@/app/lib/api", () => ({ default: api }));

const runner = vi.hoisted(() => ({ runProgram: vi.fn(), stop: vi.fn() }));
vi.mock("@/app/lib/execution/engine", () => ({
  runProgram: runner.runProgram,
}));

const reveal = vi.hoisted(() => vi.fn());

// Monaco needs a real browser; a textarea keeps the editor's contract.
vi.mock("@/app/components/ui/code-editor", () => ({
  CodeEditor: ({ ref, ...props }: CodeEditorProps) => {
    useImperativeHandle(ref, () => ({
      format: async () => false,
      focus: () => {},
      revealPosition: (line: number, column?: number) =>
        reveal(props["aria-label"], line, column),
    }));
    return (
      <textarea
        aria-label={props["aria-label"]}
        value={props.value}
        onChange={(event) => props.onChange?.(event.target.value)}
      />
    );
  },
}));

vi.mock("@/app/components/layout/ThemeToggle", () => ({
  ThemeToggle: () => null,
}));
vi.mock("@/app/components/layout/UserMenu", () => ({ UserMenu: () => null }));

const twoFiles = [
  file("main.js", { isEntryPoint: true }),
  file("util.js", { isReadOnly: true }),
];

const render = (files = twoFiles) =>
  renderWithRouter(<ExerciseIde exercise={exercise(files)} />);

describe("browser execution output", () => {
  beforeEach(() => {
    api.learning.module.mockResolvedValue({
      success: true,
      data: { id: MODULE, title: "Loops", courseId: COURSE_ID },
    });
    api.learning.exercises.mockResolvedValue({
      success: true,
      data: [],
      meta: { page: 1, hasNext: false },
    });
    api.progress.exercises.mockResolvedValue({ success: true, data: [] });
    runner.runProgram.mockImplementation((_plan, _files, options) => {
      const line = { level: "log", text: "1 2 Fizz" };
      options.onStart();
      options.onLine(line);
      return {
        stop: runner.stop,
        result: Promise.resolve({
          status: "succeeded",
          lines: [line],
          errors: [],
          durationMs: 4,
        }),
      };
    });
  });

  it("runs code into the console, apart from the assessment results", async () => {
    const user = userEvent.setup();
    render();

    await user.click(screen.getByRole("tab", { name: "Results" }));
    expect(screen.getByText("No assessment yet")).toBeInTheDocument();
    expect(screen.getByText(/your marks out of 10/)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Run" }));

    expect(runner.runProgram).toHaveBeenCalledWith(
      {
        mode: "console",
        entry: "main.js",
        runtime: "javascript",
        compile: false,
      },
      [
        { path: "main.js", content: "// main.js" },
        { path: "util.js", content: "// util.js" },
      ],
      expect.any(Object),
    );
    expect(screen.getByRole("tab", { name: "Console" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(
      await screen.findByRole("log", { name: "Console output" }),
    ).toHaveTextContent("1 2 Fizz");
  });

  it("shows compile errors with where they happened", async () => {
    runner.runProgram.mockReturnValue({
      stop: runner.stop,
      result: Promise.resolve({
        status: "compile-error",
        lines: [],
        errors: [
          {
            kind: "compile",
            message: 'Expected ";"',
            file: "main.js",
            line: 2,
            column: 5,
          },
        ],
        durationMs: 0,
      }),
    });
    const user = userEvent.setup();
    render();

    await user.click(screen.getByRole("button", { name: "Run" }));

    const log = await screen.findByRole("log", { name: "Console output" });
    await within(log).findByText("Your code didn't compile:");
    expect(log).toHaveTextContent('main.js:2:5 Expected ";"');
  });

  it("tells a runner that couldn't start apart from a mistake in the code", async () => {
    runner.runProgram.mockReturnValue({
      stop: runner.stop,
      result: Promise.resolve({
        status: "unavailable",
        lines: [],
        errors: [{ kind: "setup", message: "Python didn't download." }],
        durationMs: 0,
      }),
    });
    const user = userEvent.setup();
    render();

    await user.click(screen.getByRole("button", { name: "Run" }));

    const log = await screen.findByRole("log", { name: "Console output" });
    await within(log).findByText(/The runner couldn't start/);
    expect(log).toHaveTextContent("Python didn't download.");
    expect(log).not.toHaveTextContent("didn't compile");
  });

  it("shows the run's status and how long it took", async () => {
    const user = userEvent.setup();
    render();

    await user.click(screen.getByRole("button", { name: "Run" }));

    const status = await screen.findByRole("status");
    await within(status).findByText("Finished");
    expect(status).toHaveTextContent("in 4 ms");
  });

  it("stops a run that is still going", async () => {
    const stop = vi.fn();
    runner.runProgram.mockImplementation((_plan, _files, options) => {
      options.onStart();
      return { stop, result: new Promise(() => {}) };
    });
    const user = userEvent.setup();
    render();

    await user.click(screen.getByRole("button", { name: "Run" }));
    expect(screen.getByRole("status")).toHaveTextContent("Running");
    await user.click(screen.getByRole("button", { name: "Stop" }));

    expect(stop).toHaveBeenCalled();
  });

  it("opens a compile error's file at its line", async () => {
    runner.runProgram.mockReturnValue({
      stop: runner.stop,
      result: Promise.resolve({
        status: "compile-error",
        lines: [],
        errors: [
          {
            kind: "compile",
            message: "Unexpected end of input",
            file: "util.js",
            line: 2,
            column: 5,
          },
        ],
        durationMs: 0,
      }),
    });
    const user = userEvent.setup();
    render();

    await user.click(screen.getByRole("button", { name: "Run" }));
    await user.click(
      await screen.findByRole("button", { name: "Go to util.js, line 2" }),
    );

    expect(
      screen.getByRole("textbox", { name: "Editor for util.js" }),
    ).toBeInTheDocument();
    expect(reveal).toHaveBeenLastCalledWith("Editor for util.js", 2, 5);
  });

  it("links a Python traceback's frames to the learner's files", async () => {
    runner.runProgram.mockImplementation((_plan, _files, options) => {
      const line = {
        level: "error",
        text: 'Traceback (most recent call last):\n  File "util.py", line 3, in f\n  File "/lib/x.py", line 9\nZeroDivisionError: division by zero',
      };
      options.onStart();
      options.onLine(line);
      return {
        stop: runner.stop,
        result: Promise.resolve({
          status: "runtime-error",
          lines: [line],
          errors: [{ kind: "runtime", message: line.text }],
          durationMs: 3,
        }),
      };
    });
    const user = userEvent.setup();
    render([file("main.py", { isEntryPoint: true }), file("util.py")]);

    await user.click(screen.getByRole("button", { name: "Run" }));
    const log = await screen.findByRole("log", { name: "Console output" });
    await user.click(
      within(log).getByRole("button", { name: "Go to util.py, line 3" }),
    );

    expect(log).toHaveTextContent("ZeroDivisionError: division by zero");
    expect(within(log).getAllByRole("button")).toHaveLength(1);
    expect(reveal).toHaveBeenLastCalledWith("Editor for util.py", 3, undefined);
    expect(screen.getByRole("status")).toHaveTextContent("Runtime error");
  });

  it("renders a page in the Preview tab, reloads it, and clears the console without stopping it", async () => {
    const user = userEvent.setup();
    render([file("index.html", { isEntryPoint: true }), file("app.js")]);

    await user.click(screen.getByRole("button", { name: "Run" }));

    const [plan, files, options] = runner.runProgram.mock.calls[0];
    expect(plan).toEqual({
      mode: "preview",
      entry: "index.html",
      html: "index.html",
    });
    expect(options.previewContainer).toBeInstanceOf(HTMLElement);
    expect(screen.getByRole("tab", { name: "Preview" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(await screen.findByRole("status")).toHaveTextContent("Page live");

    // Reloading reruns the code that ran, not what has been typed since.
    await user.type(
      screen.getByRole("textbox", { name: "Editor for index.html" }),
      "<p>new</p>",
    );
    await user.click(screen.getByRole("button", { name: "Reload page" }));
    expect(runner.runProgram).toHaveBeenCalledTimes(2);
    expect(runner.runProgram.mock.calls[1][1]).toEqual(files);

    await user.click(screen.getByRole("tab", { name: "Console" }));
    const log = screen.getByRole("log", { name: "Console output" });
    await within(log).findByText("1 2 Fizz");
    const stopsBefore = runner.stop.mock.calls.length;
    await user.click(screen.getByRole("button", { name: "Clear console" }));

    expect(log).not.toHaveTextContent("1 2 Fizz");
    expect(runner.stop).toHaveBeenCalledTimes(stopsBefore);
    expect(screen.getByRole("status")).toHaveTextContent("Page live");
  });

  it("explains an empty preview before anything has run", () => {
    render([file("index.html", { isEntryPoint: true })]);

    expect(
      screen.getByText("Press Run to see your page here."),
    ).toBeInTheDocument();
  });
});
