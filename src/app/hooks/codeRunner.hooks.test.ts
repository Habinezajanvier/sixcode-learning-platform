import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { RunOptions } from "@/app/lib/execution/engine";
import { useCodeRunner } from "./codeRunner.hooks";

const engine = vi.hoisted(() => ({ runProgram: vi.fn() }));
vi.mock("@/app/lib/execution/engine", () => engine);

const plan = {
  mode: "console" as const,
  entry: "a.js",
  runtime: "javascript" as const,
  compile: false,
};
const files = [{ path: "a.js", content: "" }];

function pendingRun() {
  const stop = vi.fn();
  let options!: RunOptions;
  engine.runProgram.mockImplementationOnce((_p, _f, given: RunOptions) => {
    options = given;
    return { stop, result: new Promise(() => {}) };
  });
  return {
    stop,
    line: (text: string) => options.onLine?.({ level: "log", text }),
  };
}

describe("useCodeRunner", () => {
  it("stops the previous run and ignores its late output", () => {
    const first = pendingRun();
    const second = pendingRun();
    const { result } = renderHook(() => useCodeRunner());

    act(() => result.current.run(plan, files));
    act(() => first.line("one"));
    act(() => result.current.run(plan, files));
    act(() => first.line("late"));
    act(() => second.line("two"));

    expect(first.stop).toHaveBeenCalled();
    expect(result.current.lines).toEqual([{ level: "log", text: "two" }]);
  });

  it("stops the run when the page goes away", () => {
    const run = pendingRun();
    const { result, unmount } = renderHook(() => useCodeRunner());

    act(() => result.current.run(plan, files));
    unmount();

    expect(run.stop).toHaveBeenCalled();
  });
});
