import { describe, expect, it } from "vitest";
import { lessonMedia, playgroundEmbedUrl, videoEmbedUrl } from "./lessonMedia";

describe("videoEmbedUrl", () => {
  it("plays YouTube links without tracking cookies", () => {
    for (const url of [
      "https://www.youtube.com/watch?v=aqz-KE-bpKQ",
      "https://youtu.be/aqz-KE-bpKQ",
      "https://www.youtube.com/embed/aqz-KE-bpKQ",
    ]) {
      expect(videoEmbedUrl("youtube", url)).toBe(
        "https://www.youtube-nocookie.com/embed/aqz-KE-bpKQ",
      );
    }
  });

  it("plays Vimeo links in Vimeo's player", () => {
    expect(videoEmbedUrl("vimeo", "https://vimeo.com/76979871")).toBe(
      "https://player.vimeo.com/video/76979871",
    );
  });

  it("refuses links off the provider's domain or without a video id", () => {
    expect(
      videoEmbedUrl("youtube", "https://evil.example/watch?v=aqz-KE-bpKQ"),
    ).toBeUndefined();
    expect(
      videoEmbedUrl("youtube", "http://youtube.com/watch?v=aqz-KE-bpKQ"),
    ).toBeUndefined();
    expect(
      videoEmbedUrl("vimeo", "https://vimeo.com/channels"),
    ).toBeUndefined();
    expect(videoEmbedUrl("vimeo", "javascript:alert(1)")).toBeUndefined();
  });
});

describe("playgroundEmbedUrl", () => {
  it("turns each provider's link into its embed form", () => {
    expect(
      playgroundEmbedUrl("codepen", "https://codepen.io/ada/pen/abc123"),
    ).toBe("https://codepen.io/ada/embed/abc123?default-tab=result");
    expect(
      playgroundEmbedUrl(
        "stackblitz",
        "https://stackblitz.com/edit/js?file=index.js",
      ),
    ).toBe("https://stackblitz.com/edit/js?file=index.js&embed=1");
    expect(
      playgroundEmbedUrl("codesandbox", "https://codesandbox.io/s/xyz-42"),
    ).toBe("https://codesandbox.io/embed/xyz-42");
  });

  it("refuses links that aren't the provider's", () => {
    expect(
      playgroundEmbedUrl("codepen", "https://codepen.evil.example/ada/pen/x"),
    ).toBeUndefined();
    expect(
      playgroundEmbedUrl("stackblitz", "https://codepen.io/ada/pen/x"),
    ).toBeUndefined();
  });
});

describe("lessonMedia", () => {
  const lesson = (
    contentType: LessonContentType,
    payload: ILesson["payload"],
  ) => ({ contentType, payload }) as ILesson;

  it("reads interactive exercises and playgrounds", () => {
    expect(
      lessonMedia(
        lesson("interactive", { kind: "exercise", exerciseId: "e1" }),
      ),
    ).toEqual({
      kind: "exercise",
      exerciseId: "e1",
    });
    expect(
      lessonMedia(
        lesson("interactive", {
          kind: "embed",
          provider: "stackblitz",
          url: "https://stackblitz.com/edit/js",
        }),
      ),
    ).toEqual({
      kind: "embed",
      provider: "stackblitz",
      src: "https://stackblitz.com/edit/js?embed=1",
      href: "https://stackblitz.com/edit/js",
      height: 480,
    });
  });

  it("ignores a payload that doesn't fit the content type", () => {
    expect(lessonMedia(lesson("markdown", null))).toBeUndefined();
    expect(
      lessonMedia(lesson("video", { kind: "exercise", exerciseId: "e1" })),
    ).toBeUndefined();
    expect(
      lessonMedia(
        lesson("interactive", { source: { kind: "file", fileId: "f1" } }),
      ),
    ).toBeUndefined();
  });
});
