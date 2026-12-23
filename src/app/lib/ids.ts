const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Whether a route param can name a backend row. Every id is a UUID and the backend
 * answers anything else with a 400, so pages treat a malformed id as not found
 * without a request.
 */
export function isUuid(value: string | undefined): value is string {
  return !!value && UUID.test(value);
}

/** The failure a page renders for a malformed id, matching the backend's 404 for a missing row. */
export function notFound(entity: string): AppError {
  return { code: "NOT_FOUND", message: `${entity} not found`, statusCode: 404 };
}
