import { describe, expect, it } from "vitest";
import { parseSandboxMessage } from "./sandboxProtocol";

describe("parseSandboxMessage", () => {
  it("accepts the known messages", () => {
    expect(
      parseSandboxMessage({ type: "line", level: "warn", text: "hi" }),
    ).toEqual({ type: "line", level: "warn", text: "hi" });
    expect(parseSandboxMessage({ type: "error", message: "boom" })).toEqual({
      type: "error",
      message: "boom",
    });
    expect(parseSandboxMessage({ type: "done", extra: 1 })).toEqual({
      type: "done",
    });
    expect(parseSandboxMessage({ type: "started" })).toEqual({
      type: "started",
    });
    expect(
      parseSandboxMessage({ type: "unavailable", message: "offline" }),
    ).toEqual({ type: "unavailable", message: "offline" });
  });

  it("rejects anything else", () => {
    for (const data of [
      null,
      "done",
      42,
      { type: "navigate", url: "https://example.com" },
      { type: "line", level: "debug", text: "x" },
      { type: "line", level: "log", text: { toString: () => "x" } },
      { type: "error" },
      { type: "unavailable", message: 1 },
    ]) {
      expect(parseSandboxMessage(data)).toBeNull();
    }
  });

  it("clips very long text", () => {
    const message = parseSandboxMessage({
      type: "line",
      level: "log",
      text: "x".repeat(20_000),
    });
    expect(message?.type === "line" && message.text.length).toBeLessThan(
      10_100,
    );
  });
});
