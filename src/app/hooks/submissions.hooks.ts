import { useInfiniteQuery } from "@tanstack/react-query";
import api from "@/app/lib/api";
import { queryRequest } from "@/app/lib/api/request";
import { isUuid } from "@/app/lib/ids";
import { queryKeys } from "@/app/lib/queryKeys";

const keys = queryKeys.submissions;
const PAGE_SIZE = 10;

/** The learner's attempts at one exercise, newest first, a page at a time. */
export function useExerciseSubmissions(exerciseId: string | undefined) {
  const query = { exerciseId, limit: PAGE_SIZE };
  return useInfiniteQuery({
    queryKey: keys.list(query),
    queryFn: ({ pageParam, signal }) =>
      api.submissions.list(
        { ...query, page: pageParam },
        queryRequest({ signal }),
      ),
    initialPageParam: 1,
    getNextPageParam: (last) =>
      last.meta.hasNext ? last.meta.page + 1 : undefined,
    select: (data) => ({
      submissions: data.pages.flatMap((page) => page.data),
      total: data.pages[0]?.meta.total ?? 0,
    }),
    enabled: isUuid(exerciseId),
  });
}
