import { isAppError } from "./axios";

/** What a failed load means to the learner, which decides the copy and whether a retry can help. */
export type ErrorKind = "not_found" | "forbidden" | "offline" | "unknown";

/** Classifies a failure from the request layer; anything that is not an `AppError` is `unknown`. */
export function errorKind(error: unknown): ErrorKind {
  if (!isAppError(error)) return "unknown";
  if (error.statusCode === 404) return "not_found";
  if (error.statusCode === 403) return "forbidden";
  if (error.statusCode === 0) return "offline";
  return "unknown";
}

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
