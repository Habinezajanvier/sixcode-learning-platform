import { z } from "zod";
import { filePathProblem } from "@/app/lib/workspaceFiles";

const wholeOrEmpty = (message: string) =>
  z
    .string()
    .trim()
    .refine((v) => v === "" || (/^\d+$/.test(v) && Number(v) >= 1), {
      message,
    });

/** An exercise's own fields, as the backend accepts them; numbers stay text until sent. */
export const exerciseSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Give it a title.")
    .max(255, "Titles are at most 255 characters."),
  description: z.string().trim(),
  instructions: z.string(),
  inputDescription: z.string().trim(),
  outputDescription: z.string().trim(),
  difficulty: z.enum(["beginner", "intermediate", "advanced"]),
  exerciseType: z.enum(["coding", "project", "debugging"]),
  status: z.enum(["draft", "published", "archived"]),
  visibility: z.enum(["public", "contest_only"]),
  lessonId: z.string(),
  maxScore: z
    .string()
    .trim()
    .refine((v) => /^\d+(\.\d{1,2})?$/.test(v) && Number(v) >= 0.01, {
      message: "Enter marks above 0, with at most 2 decimals.",
    }),
  timeLimit: wholeOrEmpty("Enter whole milliseconds, at least 1."),
  memoryLimit: wholeOrEmpty("Enter whole megabytes, at least 1."),
  samples: z
    .array(
      z.object({
        input: z.string().max(10_000, "At most 10,000 characters."),
        output: z.string().max(10_000, "At most 10,000 characters."),
        explanation: z.string().max(5_000, "At most 5,000 characters."),
      }),
    )
    .max(20, "An exercise has at most 20 samples."),
});
export type ExerciseFormValues = z.infer<typeof exerciseSchema>;

/** A starter file; `existing` holds the other paths in the same language (or shared). */
export const exerciseFileSchema = (existing: string[]) =>
  z.object({
    filePath: z.string().superRefine((path, ctx) => {
      const problem = filePathProblem(path, existing);
      if (problem) ctx.addIssue({ code: "custom", message: problem });
    }),
    exerciseLanguageId: z.string(),
    language: z.string().trim().max(50, "At most 50 characters."),
    content: z.string(),
    isEntryPoint: z.boolean(),
    isReadOnly: z.boolean(),
    isRequired: z.boolean(),
  });
export type ExerciseFileFormValues = z.infer<
  ReturnType<typeof exerciseFileSchema>
>;
