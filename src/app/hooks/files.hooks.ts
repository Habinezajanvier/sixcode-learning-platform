import { useQueries } from "@tanstack/react-query";
import api from "@/app/lib/api";
import { queryRequest } from "@/app/lib/api/request";
import { isUuid } from "@/app/lib/ids";
import { queryKeys } from "@/app/lib/queryKeys";

const REFRESH_MARGIN_MS = 60_000;

const freshFor = (link: ISignedFileUrl | undefined) =>
  link
    ? Math.max(0, Date.parse(link.expiresAt) - Date.now() - REFRESH_MARGIN_MS)
    : 0;

/**
 * Signed links for uploaded files, by file id. A link is fetched again shortly
 * before it expires, when the component next mounts or the window regains focus.
 */
export function useSignedFileUrls(ids: string[]) {
  const fileIds = ids.filter(isUuid);
  return useQueries({
    queries: fileIds.map((id) => ({
      queryKey: queryKeys.files.signedUrl(id),
      queryFn: ({ signal }: { signal: AbortSignal }) =>
        api.files.signedUrl(id, queryRequest({ signal })),
      staleTime: ({ state }: { state: { data?: ISignedFileUrl } }) =>
        freshFor(state.data),
    })),
    combine: (results) => ({
      urls: new Map(
        results.flatMap((result, i) =>
          result.data ? [[fileIds[i], result.data.url] as const] : [],
        ),
      ),
      isPending: results.some((result) => result.isPending),
      error: results.find((result) => result.error)?.error ?? null,
      refetch: () => results.forEach((result) => void result.refetch()),
    }),
  });
}
