import { z } from "zod";

/** An invite code as the learner types it; the backend compares it exactly. */
export const inviteCodeSchema = z.object({
  code: z
    .string()
    .trim()
    .min(1, "Enter the invite code you were given.")
    .max(64, "Invite codes are at most 64 characters."),
});

export type InviteCodeFormValues = z.infer<typeof inviteCodeSchema>;
