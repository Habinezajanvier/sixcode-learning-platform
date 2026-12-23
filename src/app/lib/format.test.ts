import { describe, expect, it } from "vitest";
import { timeAgo } from "./format";

const NOW = Date.parse("2026-12-23T12:00:00Z");
const before = (seconds: number) =>
  new Date(NOW - seconds * 1000).toISOString();

describe("timeAgo", () => {
  it.each([
    [10, "just now"],
    [5 * 60, "5 minutes ago"],
    [2 * 3600, "2 hours ago"],
    [24 * 3600, "yesterday"],
    [3 * 24 * 3600, "3 days ago"],
    [14 * 24 * 3600, "2 weeks ago"],
    [400 * 24 * 3600, "last year"],
  ])("formats %is ago as %s", (seconds, expected) => {
    expect(timeAgo(before(seconds), NOW)).toBe(expected);
  });
});
