import { z } from "zod";
import { isProviderUrl } from "@/app/lib/lessonMedia";

const title = z
  .string()
  .trim()
  .min(1, "Give it a title.")
  .max(255, "Titles are at most 255 characters.");
const description = z.string().trim();
const status = z.enum(["draft", "published", "archived"]);

/** A learning path as the backend accepts it. */
export const pathSchema = z.object({
  title,
  description,
  difficulty: z.enum(["beginner", "intermediate", "advanced"]),
  status,
});
export type PathFormValues = z.infer<typeof pathSchema>;

/** A course; its path and position are set where it is created. */
export const courseSchema = z.object({ title, description, status });
export type CourseFormValues = z.infer<typeof courseSchema>;

/** A module; modules have no status and follow their course. */
export const moduleSchema = z.object({ title, description });
export type ModuleFormValues = z.infer<typeof moduleSchema>;

const minutes = z
  .string()
  .trim()
  .refine((v) => v === "" || (/^\d+$/.test(v) && Number(v) >= 1), {
    message: "Enter whole minutes, at least 1.",
  });

/**
 * A lesson. The payload fields that apply depend on the content type; links are
 * checked as the backend checks them (https, on the provider's site).
 */
export const lessonSchema = z
  .object({
    title,
    content: z.string(),
    contentType: z.enum(["markdown", "video", "interactive"]),
    estimatedDuration: minutes,
    videoSource: z.enum(["external", "file"]),
    videoProvider: z.enum(["youtube", "vimeo"]),
    videoUrl: z.string().trim(),
    interactiveKind: z.enum(["exercise", "embed"]),
    exerciseId: z.string(),
    embedProvider: z.enum(["codepen", "stackblitz", "codesandbox"]),
    embedUrl: z.string().trim(),
    embedHeight: z
      .string()
      .trim()
      .refine((v) => v === "" || /^\d+$/.test(v), {
        message: "Enter a height in pixels.",
      }),
  })
  .superRefine((v, ctx) => {
    const issue = (path: string, message: string) =>
      ctx.addIssue({ code: "custom", path: [path], message });
    if (v.contentType === "markdown" && !v.content.trim()) {
      issue("content", "Write the lesson's content.");
    }
    if (v.contentType === "video" && v.videoSource === "external") {
      if (!isProviderUrl(v.videoProvider, v.videoUrl)) {
        issue("videoUrl", `Enter an https link on ${v.videoProvider}.`);
      }
    }
    if (v.contentType === "interactive") {
      if (v.interactiveKind === "exercise" && !v.exerciseId) {
        issue("exerciseId", "Choose an exercise from this module.");
      }
      if (
        v.interactiveKind === "embed" &&
        !isProviderUrl(v.embedProvider, v.embedUrl)
      ) {
        issue("embedUrl", `Enter an https link on ${v.embedProvider}.`);
      }
    }
  });
export type LessonFormValues = z.infer<typeof lessonSchema>;
