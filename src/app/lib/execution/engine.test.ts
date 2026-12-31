import { beforeEach, describe, expect, it, vi } from "vitest";
import { runProgram } from "./engine";
import type { SandboxMessage } from "./sandboxProtocol";

const mocks = vi.hoisted(() => ({
  compile: vi.fn(),
  openSandbox: vi.fn(),
  close: vi.fn(),
}));
vi.mock("./compiler", () => ({ compile: mocks.compile }));
vi.mock("./sandbox", () => ({ openSandbox: mocks.openSandbox }));

let send: (message: SandboxMessage) => void;

beforeEach(() => {
  mocks.openSandbox.mockImplementation(({ onMessage }) => {
    send = onMessage;
    return { close: mocks.close };
  });
});

const js = [{ path: "index.js", content: "console.log(1)" }];
const consolePlan = {
  mode: "console" as const,
  entry: "index.js",
  compile: false,
};

describe("runProgram", () => {
  it("runs plain JavaScript without the compiler and streams its output", async () => {
    const onLine = vi.fn();
    const run = runProgram(consolePlan, js, { onLine });
    await vi.waitFor(() => expect(mocks.openSandbox).toHaveBeenCalled());

    expect(mocks.compile).not.toHaveBeenCalled();
    expect(mocks.openSandbox.mock.calls[0][0]).toMatchObject({
      code: "console.log(1)",
      visible: false,
    });
    send({ type: "line", level: "log", text: "1" });
    send({ type: "done" });

    const result = await run.result;
    expect(result.status).toBe("succeeded");
    expect(onLine).toHaveBeenCalledWith({ level: "log", text: "1" });
    expect(mocks.close).toHaveBeenCalled();
  });

  it("reports compile errors without opening a sandbox", async () => {
    const error = {
      kind: "compile",
      message: "Unexpected }",
      file: "main.ts",
      line: 2,
    };
    mocks.compile.mockResolvedValue({ ok: false, errors: [error] });

    const result = await runProgram(
      { mode: "console", entry: "main.ts", compile: true },
      [{ path: "main.ts", content: "}" }],
    ).result;

    expect(result).toMatchObject({ status: "compile-error", errors: [error] });
    expect(mocks.openSandbox).not.toHaveBeenCalled();
  });

  it("marks a run with uncaught errors as a runtime error", async () => {
    const run = runProgram(consolePlan, js);
    await vi.waitFor(() => expect(mocks.openSandbox).toHaveBeenCalled());
    send({ type: "error", message: "ReferenceError: x is not defined" });
    send({ type: "done" });

    expect(await run.result).toMatchObject({
      status: "runtime-error",
      lines: [{ level: "error", text: "ReferenceError: x is not defined" }],
    });
  });

  it("stops a program that runs past the time limit", async () => {
    const run = runProgram(consolePlan, js, { timeoutMs: 20 });
    const result = await run.result;

    expect(result.status).toBe("timed-out");
    expect(result.errors[0].message).toMatch(/Stopped after/);
    expect(mocks.close).toHaveBeenCalled();
  });

  it("caps the output", async () => {
    const run = runProgram(consolePlan, js);
    await vi.waitFor(() => expect(mocks.openSandbox).toHaveBeenCalled());
    for (let i = 0; i < 1100; i++)
      send({ type: "line", level: "log", text: `${i}` });
    send({ type: "done" });

    const { lines } = await run.result;
    expect(lines).toHaveLength(1001);
    expect(lines.at(-1)?.text).toMatch(/Output stopped/);
  });

  it("keeps a preview open after it loads, until stopped", async () => {
    const container = document.createElement("div");
    const run = runProgram(
      { mode: "preview", entry: "app.js", html: "index.html" },
      [
        { path: "index.html", content: '<script src="app.js"></script>' },
        { path: "app.js", content: "document.title = 'x'" },
      ],
      { previewContainer: container },
    );
    await vi.waitFor(() => expect(mocks.openSandbox).toHaveBeenCalled());

    const options = mocks.openSandbox.mock.calls[0][0];
    expect(options).toMatchObject({ container, visible: true });
    expect(options.document).toContain("document.title = 'x'");
    send({ type: "loaded" });
    expect((await run.result).status).toBe("succeeded");
    expect(mocks.close).not.toHaveBeenCalled();

    run.stop();
    expect(mocks.close).toHaveBeenCalled();
  });

  it("settles as stopped when stopped before it starts", async () => {
    mocks.compile.mockResolvedValue({ ok: true, js: "", css: "" });
    const run = runProgram({ mode: "console", entry: "a.ts", compile: true }, [
      { path: "a.ts", content: "" },
    ]);
    run.stop();

    expect((await run.result).status).toBe("stopped");
    await Promise.resolve();
    expect(mocks.openSandbox).not.toHaveBeenCalled();
  });
});
