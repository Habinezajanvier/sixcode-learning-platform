import { describe, expect, it } from "vitest";
import { apiErrorMessage, errorKind } from "./errorMessage";

const appError = (statusCode: number, extra: Partial<AppError> = {}) => ({
  code: "X",
  message: "Backend said no",
  statusCode,
  ...extra,
});

describe("errorKind", () => {
  it.each([
    [404, "not_found"],
    [403, "forbidden"],
    [0, "offline"],
    [500, "unknown"],
    [409, "unknown"],
  ])("classifies status %i as %s", (status, kind) => {
    expect(errorKind(appError(status))).toBe(kind);
  });

  it("treats anything that is not an AppError as unknown", () => {
    expect(errorKind(new Error("boom"))).toBe("unknown");
    expect(errorKind(undefined)).toBe("unknown");
  });
});

describe("apiErrorMessage", () => {
  it("returns the backend's message", () => {
    expect(apiErrorMessage(appError(500))).toBe("Backend said no");
  });

  it("joins validation details over the generic message", () => {
    const error = appError(400, {
      details: [{ message: "Title is required." }, { message: "Too long." }],
    });
    expect(apiErrorMessage(error)).toBe("Title is required. Too long.");
  });

  it("explains a request that never reached the server", () => {
    expect(apiErrorMessage(appError(0))).toMatch(/can't reach the server/i);
  });

  it("falls back to generic copy for unknown errors", () => {
    expect(apiErrorMessage("nope")).toMatch(/something went wrong/i);
  });
});
