import { z } from "zod";
import { filePathProblem } from "@/app/lib/workspaceFiles";

/** A new or renamed workspace file's path; `existing` holds the workspace's other paths. */
export const filePathSchema = (existing: string[]) =>
  z.object({
    path: z.string().superRefine((path, ctx) => {
      const problem = filePathProblem(path, existing);
      if (problem) ctx.addIssue({ code: "custom", message: problem });
    }),
  });

export type FilePathFormValues = z.infer<ReturnType<typeof filePathSchema>>;
