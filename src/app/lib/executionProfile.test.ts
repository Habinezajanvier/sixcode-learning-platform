import { describe, expect, it } from "vitest";
import {
  executionProfileBody,
  executionProfileFormValues,
  formatBytes,
} from "./executionProfile";
import { executionProfileSchema } from "./zod-schema";

const filled = {
  ...executionProfileFormValues(),
  name: "Python 3.12",
  language: "python",
  providerLanguageKey: "71",
  timeLimit: "2000",
  timeout: "5000",
  memoryLimit: "256",
  cpuLimit: "1000",
};
const issues = (over: object) =>
  executionProfileSchema
    .safeParse({ ...filled, ...over })
    .error?.issues.map((i) => i.path[0]) ?? [];

describe("execution profile form", () => {
  it("starts a new profile from the backend's defaults, limits left to choose", () => {
    expect(executionProfileFormValues()).toMatchObject({
      runtimeType: "container",
      executionMode: "batch",
      timeLimit: "",
      maxOutputSize: "65536",
      maxSourceSize: "262144",
      maxRetries: "2",
    });
  });

  it("checks the backend's rules", () => {
    expect(issues({})).toEqual([]);
    expect(issues({ providerLanguageKey: "" })).toEqual([
      "providerLanguageKey",
    ]);
    expect(issues({ runtimeType: "browser", providerLanguageKey: "" })).toEqual(
      [],
    );
    expect(issues({ timeout: "1000" })).toEqual(["timeout"]);
    expect(issues({ maxRetries: "11" })).toEqual(["maxRetries"]);
    expect(issues({ memoryLimit: "0" })).toEqual(["memoryLimit"]);
  });

  it("sends only the managed fields, with the runtime's provider", () => {
    const body = executionProfileBody(filled);
    expect(Object.keys(body).sort()).toEqual(
      [
        "cpuLimit",
        "entryPoint",
        "executionMode",
        "language",
        "languageVersion",
        "maxOutputSize",
        "maxRetries",
        "maxSourceSize",
        "memoryLimit",
        "name",
        "provider",
        "providerLanguageKey",
        "runtimeType",
        "timeLimit",
        "timeout",
      ].sort(),
    );
    expect(body).toMatchObject({
      provider: "judge0",
      timeLimit: 2000,
      languageVersion: null,
      entryPoint: null,
    });
    expect(
      executionProfileBody({ ...filled, runtimeType: "browser" }),
    ).toMatchObject({ provider: "browser", providerLanguageKey: null });
  });

  it("writes sizes in their largest whole unit", () => {
    expect(formatBytes(65_536)).toBe("64 KB");
    expect(formatBytes(1_048_576)).toBe("1 MB");
    expect(formatBytes(1000)).toBe("1000 bytes");
  });
});
