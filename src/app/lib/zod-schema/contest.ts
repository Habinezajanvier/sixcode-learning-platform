import { z } from "zod";

const MINUTE = 60_000;

const countOrEmpty = z
  .string()
  .trim()
  .refine((v) => v === "" || (/^\d+$/.test(v) && Number(v) >= 1), {
    message: "Enter a whole number, at least 1, or leave it empty.",
  });

const time = (value: string) => (value ? new Date(value).getTime() : null);

/** A contest's settings, with the backend's schedule rules. Times are `datetime-local` values. */
export const contestSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, "Give it a title.")
      .max(255, "Titles are at most 255 characters."),
    description: z.string().trim(),
    instructions: z.string(),
    registrationStartAt: z.string(),
    registrationEndAt: z.string(),
    startAt: z.string().min(1, "Choose when it starts."),
    endAt: z.string().min(1, "Choose when it ends."),
    durationMinutes: countOrEmpty,
    visibility: z.enum(["public", "private"]),
    maxParticipants: countOrEmpty,
    learningPathId: z.string(),
    submissionLimit: countOrEmpty,
    lateSubmissionPolicy: z.enum(["accept_unscored", "reject"]),
    leaderboardVisibility: z.enum(["live", "after_end", "hidden"]),
    scoringStrategy: z.enum(["best_submission"]),
  })
  .superRefine((values, ctx) => {
    const issue = (path: string, message: string) =>
      ctx.addIssue({ code: "custom", path: [path], message });
    const start = time(values.startAt);
    const end = time(values.endAt);
    const regStart = time(values.registrationStartAt);
    const regEnd = time(values.registrationEndAt);

    if (start !== null && end !== null && start >= end) {
      issue("endAt", "It must end after it starts.");
    }
    if (regStart !== null && regEnd !== null && regStart >= regEnd) {
      issue("registrationEndAt", "Registration must close after it opens.");
    }
    if (regEnd !== null && end !== null && regEnd > end) {
      issue("registrationEndAt", "Registration can't close after the end.");
    }
    if (
      values.durationMinutes &&
      start !== null &&
      end !== null &&
      Number(values.durationMinutes) * MINUTE > end - start
    ) {
      issue(
        "durationMinutes",
        "The time limit must fit between start and end.",
      );
    }
  });
export type ContestFormValues = z.infer<typeof contestSchema>;

/** A contest exercise's marks and weight. */
export const contestExerciseSchema = z.object({
  maximumScore: z
    .string()
    .trim()
    .refine((v) => /^\d+(\.\d{1,2})?$/.test(v) && Number(v) >= 0.01, {
      message: "Enter marks above 0, with at most 2 decimals.",
    }),
  scoringWeight: z
    .string()
    .trim()
    .refine((v) => /^\d+(\.\d{1,2})?$/.test(v), {
      message: "Enter a number of at least 0, with at most 2 decimals.",
    }),
});
export type ContestExerciseFormValues = z.infer<typeof contestExerciseSchema>;
