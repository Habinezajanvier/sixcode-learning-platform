import type { LessonFormValues } from "@/app/lib/zod-schema";

const isVideo = (p: ILesson["payload"]): p is IVideoPayload =>
  !!p && "source" in p;
const isInteractive = (p: ILesson["payload"]): p is InteractivePayload =>
  !!p && "kind" in p;

/** The form's starting values: the lesson's own, or a new Markdown lesson's. */
export function lessonFormValues(lesson?: ILesson): LessonFormValues {
  const payload = lesson?.payload ?? null;
  const video = isVideo(payload) ? payload : null;
  const interactive = isInteractive(payload) ? payload : null;
  const external = video?.source.kind === "external" ? video.source : null;
  const embed = interactive?.kind === "embed" ? interactive : null;

  return {
    title: lesson?.title ?? "",
    content: lesson?.content ?? "",
    contentType: lesson?.contentType ?? "markdown",
    estimatedDuration: lesson?.estimatedDuration?.toString() ?? "",
    videoSource: video?.source.kind === "file" ? "file" : "external",
    videoProvider: external?.provider ?? "youtube",
    videoUrl: external?.url ?? "",
    interactiveKind: interactive?.kind ?? "exercise",
    exerciseId: interactive?.kind === "exercise" ? interactive.exerciseId : "",
    embedProvider: embed?.provider ?? "codepen",
    embedUrl: embed?.url ?? "",
    embedHeight: embed?.height?.toString() ?? "",
  };
}

/**
 * The payload the backend expects for the chosen content type. An uploaded video can't
 * be replaced with a file here, so it is kept as it was, along with its poster and
 * captions; a link keeps the original's duration, poster and captions too.
 */
function lessonPayload(
  values: LessonFormValues,
  original?: ILesson,
): LessonBody["payload"] {
  const before = original?.payload ?? null;
  if (values.contentType === "video") {
    const kept = isVideo(before) ? before : null;
    if (values.videoSource === "file" && kept) return kept;
    return {
      ...kept,
      source: {
        kind: "external",
        provider: values.videoProvider,
        url: values.videoUrl,
      },
    };
  }
  if (values.contentType === "interactive") {
    return values.interactiveKind === "exercise"
      ? { kind: "exercise", exerciseId: values.exerciseId }
      : {
          kind: "embed",
          provider: values.embedProvider,
          url: values.embedUrl,
          ...(values.embedHeight && { height: Number(values.embedHeight) }),
        };
  }
  return null;
}

/** The request body for the lesson's own fields; its module and position are set by the caller. */
export function lessonBody(
  values: LessonFormValues,
  original?: ILesson,
): Omit<LessonBody, "moduleId"> {
  return {
    title: values.title,
    content: values.content,
    contentType: values.contentType,
    payload: lessonPayload(values, original),
    estimatedDuration: values.estimatedDuration
      ? Number(values.estimatedDuration)
      : null,
  };
}
