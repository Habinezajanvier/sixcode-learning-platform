import { afterEach, describe, expect, it } from "vitest";
import { mockHttp, page } from "@/test/http";
import axiosInstance from "../axios";
import { fetchAllPages, queryRequest } from "../request";
import learningApi from "./learning.api";
import progressApi from "./progress.api";

const ID = "6f1c2b9e-1f0a-4c8e-9d3b-2a7e5c4b1d00";

describe("learning api contracts", () => {
  let http: ReturnType<typeof mockHttp> | undefined;
  afterEach(() => http?.restore());

  it("lists learning paths with the caller's filters", async () => {
    http = mockHttp(axiosInstance, () => ({ status: 200, data: page([]) }));

    await learningApi.learningPaths({
      status: "published",
      page: 2,
      limit: 12,
    });

    expect(http.calls[0].url).toBe("/learning-paths");
    expect(http.calls[0].params).toEqual({
      status: "published",
      page: 2,
      limit: 12,
    });
  });

  it("orders courses and exercises by position unless told otherwise", async () => {
    http = mockHttp(axiosInstance, () => ({ status: 200, data: page([]) }));

    await learningApi.courses({ learningPathId: ID });
    await learningApi.exercises({ lessonId: ID, orderType: "desc" });

    expect(http.calls[0].params).toEqual({
      orderBy: "position",
      orderType: "asc",
      learningPathId: ID,
    });
    expect(http.calls[1].params).toMatchObject({
      orderBy: "position",
      orderType: "desc",
      lessonId: ID,
    });
  });

  it("lets the curriculum sort apply and sends languages as one value", async () => {
    http = mockHttp(axiosInstance, () => ({ status: 200, data: page([]) }));

    await learningApi.exercises({
      sort: "curriculum",
      language: ["python", "javascript"],
      progress: "not_started",
    });

    expect(http.calls[0].params).toEqual({
      sort: "curriculum",
      language: "python,javascript",
      progress: "not_started",
    });
  });

  it("collects every page of a module's lessons in reading order", async () => {
    http = mockHttp(axiosInstance, (config) => {
      const n = config.params.page as number;
      return { status: 200, data: page([{ id: `lesson-${n}` }], n, 3) };
    });

    const lessons = await learningApi.moduleLessons(ID);

    expect(lessons.map((l) => l.id)).toEqual([
      "lesson-1",
      "lesson-2",
      "lesson-3",
    ]);
    expect(http.calls.map((c) => c.params)).toEqual(
      [1, 2, 3].map((n) => ({
        orderBy: "position",
        orderType: "asc",
        moduleId: ID,
        page: n,
        limit: 100,
      })),
    );
  });

  it("forwards the query's signal and silences the toast", async () => {
    http = mockHttp(axiosInstance, () => ({
      status: 200,
      data: { success: true, data: {} },
    }));
    const { signal } = new AbortController();

    await learningApi.exercise(ID, queryRequest({ signal }));

    expect(http.calls[0].url).toBe(`/exercises/${ID}`);
    expect(http.calls[0].signal).toBe(signal);
    expect(http.calls[0].silent).toBe(true);
  });

  it("records lesson progress with a PUT of the status", async () => {
    http = mockHttp(axiosInstance, () => ({
      status: 200,
      data: { success: true, data: {} },
    }));

    await progressApi.updateLesson(ID, "completed");
    await progressApi.lessons({ courseId: ID });

    expect(http.calls[0].method).toBe("put");
    expect(http.calls[0].url).toBe(`/progress/lessons/${ID}`);
    expect(JSON.parse(http.calls[0].data as string)).toEqual({
      status: "completed",
    });
    expect(http.calls[1].params).toEqual({ courseId: ID });
  });
});

describe("fetchAllPages", () => {
  it("stops at the last page", async () => {
    const rows = await fetchAllPages(async (n) => page([n], n, 2));
    expect(rows).toEqual([1, 2]);
  });

  it("refuses to loop forever when the backend never stops reporting hasNext", async () => {
    await expect(
      fetchAllPages(async (n) => page([n], n, Number.POSITIVE_INFINITY)),
    ).rejects.toThrow(/did not end/);
  });
});
