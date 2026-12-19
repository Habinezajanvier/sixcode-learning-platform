import { isAppError } from "./axios";

/**
 * Surfaces what the backend actually said, so a server outage or a validation failure
 * never masquerades as a generic error. Falls back to our own copy only when no
 * response reached us.
 */
export function apiErrorMessage(error: unknown): string {
  if (!isAppError(error)) return "Something went wrong. Please try again.";

  if (error.statusCode === 0)
    return "Can't reach the server. Check your connection and try again.";

  if (error.details?.length)
    return error.details.map((detail) => detail.message).join(" ");

  return error.message || "Something went wrong. Please try again.";
}
