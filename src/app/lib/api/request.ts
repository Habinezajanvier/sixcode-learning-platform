import type { GenericAbortSignal } from "axios";

/** Per-call options every api method forwards to axios. */
export interface RequestOptions {
  signal?: GenericAbortSignal;
  /** Skips the central `api:error` toast; the caller shows the failure itself. */
  silent?: boolean;
}

/**
 * Options for a request issued by a query: cancelled with the query, and silent
 * because the page renders the failure inline with `<ErrorState>`.
 */
export function queryRequest({
  signal,
}: {
  signal: AbortSignal;
}): RequestOptions {
  return { signal, silent: true };
}

/** The backend's ceiling for `limit` on every list endpoint. */
export const MAX_PAGE_SIZE = 100;

// 100 pages of 100 rows is far beyond any real catalog; reaching it means the
// backend keeps reporting `hasNext`, and looping on would never end.
const MAX_PAGES = 100;

/**
 * Collects every row of a paginated list for screens that need the whole set (a
 * course outline), walking `meta.hasNext` instead of trusting a single page.
 */
export async function fetchAllPages<T>(
  fetchPage: (page: number) => Promise<PaginatedResult<T>>,
): Promise<T[]> {
  const rows: T[] = [];
  for (let page = 1; page <= MAX_PAGES; page++) {
    const { data, meta } = await fetchPage(page);
    rows.push(...data);
    if (!meta.hasNext) return rows;
  }
  throw new Error(`List did not end after ${MAX_PAGES} pages`);
}
