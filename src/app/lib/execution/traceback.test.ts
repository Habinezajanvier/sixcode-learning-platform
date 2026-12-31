import { describe, expect, it } from "vitest";
import { tracebackFrame } from "./traceback";

describe("tracebackFrame", () => {
  it("reads the file and line of a frame", () => {
    expect(tracebackFrame('  File "lib/util.py", line 12, in f')).toEqual({
      file: "lib/util.py",
      line: 12,
    });
  });

  it("ignores other lines and frames that aren't files", () => {
    expect(tracebackFrame("ZeroDivisionError: division by zero")).toBeNull();
    expect(tracebackFrame('  File "<exec>", line 1')).toBeNull();
  });
});
