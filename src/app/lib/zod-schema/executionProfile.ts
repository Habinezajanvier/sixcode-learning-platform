import { z } from "zod";

const whole = (min: number, message: string, max = Infinity) =>
  z
    .string()
    .trim()
    .refine((v) => /^\d+$/.test(v) && Number(v) >= min && Number(v) <= max, {
      message,
    });

/**
 * The execution profile fields authors may change, checked as the backend checks
 * them. Numbers stay text until sent.
 */
export const executionProfileSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "Give it a name.")
      .max(255, "Names are at most 255 characters."),
    runtimeType: z.enum(["container", "browser"]),
    language: z
      .string()
      .trim()
      .min(1, "Enter the language, such as python.")
      .max(100, "At most 100 characters."),
    languageVersion: z.string().trim().max(50, "At most 50 characters."),
    providerLanguageKey: z.string().trim().max(100, "At most 100 characters."),
    executionMode: z.enum(["batch", "interactive"]),
    entryPoint: z.string().trim().max(500, "At most 500 characters."),
    timeLimit: whole(1, "Enter whole milliseconds, at least 1."),
    timeout: whole(1, "Enter whole milliseconds, at least 1."),
    memoryLimit: whole(1, "Enter whole megabytes, at least 1."),
    cpuLimit: whole(1, "Enter whole millicores, at least 1."),
    maxOutputSize: whole(1, "Enter whole bytes, at least 1."),
    maxSourceSize: whole(1, "Enter whole bytes, at least 1."),
    maxRetries: whole(0, "Enter a whole number from 0 to 10.", 10),
  })
  .superRefine((values, ctx) => {
    if (values.runtimeType === "container" && !values.providerLanguageKey) {
      ctx.addIssue({
        code: "custom",
        path: ["providerLanguageKey"],
        message: "Server profiles need the provider's language id.",
      });
    }
    if (
      /^\d+$/.test(values.timeLimit) &&
      /^\d+$/.test(values.timeout) &&
      Number(values.timeLimit) > Number(values.timeout)
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["timeout"],
        message: "The timeout can't be shorter than the time limit.",
      });
    }
  });
export type ExecutionProfileFormValues = z.infer<typeof executionProfileSchema>;
