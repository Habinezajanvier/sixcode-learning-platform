import { describe, expect, it } from "vitest";
import { lessonSchema } from "@/app/lib/zod-schema";
import { lessonBody, lessonFormValues } from "./lessonForm";

const lesson = (overrides: Partial<ILesson> = {}): ILesson => ({
  id: "l1",
  createdAt: "2027-01-01T00:00:00Z",
  updatedAt: "2027-01-01T00:00:00Z",
  moduleId: "m1",
  title: "Variables",
  contentType: "markdown",
  position: 0,
  estimatedDuration: 10,
  content: "# Variables",
  payload: null,
  ...overrides,
});

const uploaded: IVideoPayload = {
  source: { kind: "file", fileId: "f1" },
  posterFileId: "f2",
  captions: [{ language: "en", fileId: "f3" }],
};

describe("lessonFormValues and lessonBody", () => {
  it("round-trips a Markdown lesson", () => {
    const values = lessonFormValues(lesson());
    expect(values.estimatedDuration).toBe("10");
    expect(lessonBody(values, lesson())).toEqual({
      title: "Variables",
      content: "# Variables",
      contentType: "markdown",
      payload: null,
      estimatedDuration: 10,
    });
  });

  it("clears the duration when it's emptied", () => {
    const values = { ...lessonFormValues(lesson()), estimatedDuration: "" };
    expect(lessonBody(values).estimatedDuration).toBeNull();
  });

  it("keeps an uploaded video, with its poster and captions", () => {
    const original = lesson({ contentType: "video", payload: uploaded });
    const values = lessonFormValues(original);
    expect(values.videoSource).toBe("file");
    expect(lessonBody(values, original).payload).toEqual(uploaded);
  });

  it("swaps an uploaded video for a link, keeping its captions", () => {
    const original = lesson({ contentType: "video", payload: uploaded });
    const values = {
      ...lessonFormValues(original),
      videoSource: "external" as const,
      videoUrl: "https://youtu.be/dQw4w9WgXcQ",
    };
    expect(lessonBody(values, original).payload).toEqual({
      ...uploaded,
      source: {
        kind: "external",
        provider: "youtube",
        url: "https://youtu.be/dQw4w9WgXcQ",
      },
    });
  });

  it("builds interactive payloads", () => {
    const base = { ...lessonFormValues(), contentType: "interactive" as const };
    expect(lessonBody({ ...base, exerciseId: "e1" }).payload).toEqual({
      kind: "exercise",
      exerciseId: "e1",
    });
    expect(
      lessonBody({
        ...base,
        interactiveKind: "embed",
        embedProvider: "codepen",
        embedUrl: "https://codepen.io/a/pen/xyz",
        embedHeight: "600",
      }).payload,
    ).toEqual({
      kind: "embed",
      provider: "codepen",
      url: "https://codepen.io/a/pen/xyz",
      height: 600,
    });
  });
});

describe("lessonSchema", () => {
  const valid = { ...lessonFormValues(), title: "Loops", content: "Text" };
  const errorsOf = (values: object) => {
    const result = lessonSchema.safeParse(values);
    return result.success
      ? []
      : result.error.issues.map((issue) => issue.path.join("."));
  };

  it("accepts a complete lesson", () => {
    expect(errorsOf(valid)).toEqual([]);
  });

  it("checks what each content type needs, as the backend does", () => {
    expect(errorsOf({ ...valid, content: " " })).toEqual(["content"]);
    expect(
      errorsOf({
        ...valid,
        contentType: "video",
        videoUrl: "http://youtube.com/watch?v=1",
      }),
    ).toEqual(["videoUrl"]);
    expect(
      errorsOf({
        ...valid,
        contentType: "video",
        videoProvider: "vimeo",
        videoUrl: "https://youtube.com/watch?v=abcdef",
      }),
    ).toEqual(["videoUrl"]);
    expect(errorsOf({ ...valid, contentType: "interactive" })).toEqual([
      "exerciseId",
    ]);
    expect(errorsOf({ ...valid, estimatedDuration: "0" })).toEqual([
      "estimatedDuration",
    ]);
  });
});
