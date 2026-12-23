import { describe, expect, it } from "vitest";
import { isUuid } from "./ids";
import {
  completedLessonIds,
  languageLabel,
  lessonContext,
  nextLesson,
  type ICourseOutline,
} from "./learning";

const lesson = (id: string) => ({ id }) as ILessonSummary;

const outline = {
  id: "course",
  modules: [
    { id: "m1", title: "Basics", lessons: [lesson("a"), lesson("b")] },
    { id: "m2", title: "Loops", lessons: [lesson("c")] },
  ],
} as unknown as ICourseOutline;

describe("learning helpers", () => {
  it("counts only completed lessons, not ones merely opened", () => {
    const ids = completedLessonIds([
      { lessonId: "a", status: "completed" },
      { lessonId: "b", status: "in_progress" },
    ] as ILessonProgress[]);
    expect([...ids]).toEqual(["a"]);
  });

  it("picks the first unfinished lesson across modules", () => {
    expect(nextLesson(outline, new Set(["a", "b"]))?.id).toBe("c");
    expect(nextLesson(outline, new Set(["a", "b", "c"]))?.id).toBe("a");
  });

  it("finds a lesson's module and neighbours across module boundaries", () => {
    const context = lessonContext(outline, "b");
    expect(context.module?.title).toBe("Basics");
    expect(context.previous?.id).toBe("a");
    expect(context.next?.id).toBe("c");
    expect(context.moduleNumber).toBe(1);
    expect(context.nextModule?.id).toBe(outline.modules[1].id);
  });

  it("reports no module change between lessons of the same module", () => {
    expect(lessonContext(outline, "a").nextModule).toBeUndefined();
  });

  it("has no neighbours for a lesson outside the course", () => {
    expect(lessonContext(outline, "zzz")).toEqual({
      module: undefined,
      moduleNumber: undefined,
      previous: undefined,
      next: undefined,
      nextModule: undefined,
    });
  });

  it("labels known and unknown languages", () => {
    expect(languageLabel("python", "3.12")).toBe("Python 3.12");
    expect(languageLabel("cpp")).toBe("C++");
    expect(languageLabel("kotlin")).toBe("Kotlin");
  });

  it("accepts only UUIDs as ids", () => {
    expect(isUuid("6f1c2b9e-1f0a-4c8e-9d3b-2a7e5c4b1d00")).toBe(true);
    expect(isUuid("42")).toBe(false);
    expect(isUuid("intro-to-js")).toBe(false);
    expect(isUuid(undefined)).toBe(false);
  });
});
