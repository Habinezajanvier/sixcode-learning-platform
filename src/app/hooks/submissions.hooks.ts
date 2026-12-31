import { useEffect, useRef } from "react";
import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import api from "@/app/lib/api";
import { queryRequest } from "@/app/lib/api/request";
import { isUuid } from "@/app/lib/ids";
import { queryKeys } from "@/app/lib/queryKeys";
import {
  isSubmissionInProgress,
  submissionPollDelay,
} from "@/app/lib/submission";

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

/**
 * One attempt, polled while the backend executes and assesses it (execution is
 * asynchronous), then left alone. When it settles, the history and the learner's
 * progress refetch, since the backend has updated both.
 */
export function useSubmission(id: string | undefined) {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: keys.detail(id ?? ""),
    queryFn: ({ signal }) => api.submissions.get(id!, queryRequest({ signal })),
    select: (res) => res.data,
    enabled: isUuid(id),
    refetchInterval: ({ state }) => {
      const status = state.data?.data.status;
      return status && isSubmissionInProgress(status)
        ? submissionPollDelay(state.dataUpdateCount)
        : false;
    },
  });

  const status = query.data?.status;
  const previous = useRef(status);
  useEffect(() => {
    const was = previous.current;
    previous.current = status;
    if (
      was &&
      status &&
      isSubmissionInProgress(was) &&
      !isSubmissionInProgress(status)
    ) {
      void queryClient.invalidateQueries({ queryKey: keys.lists() });
      void queryClient.invalidateQueries({ queryKey: keys.results(id ?? "") });
      // A contest attempt also moves the learner's contest points and standing.
      if (query.data?.context === "contest") {
        void queryClient.invalidateQueries({
          queryKey: queryKeys.contests.all(),
        });
      }
      void queryClient.invalidateQueries({
        queryKey: queryKeys.progress.all(),
      });
    }
  }, [status, id, query.data?.context, queryClient]);

  return query;
}

/**
 * Every assessment of one attempt, oldest first. A re-assessment adds a result and
 * never replaces an earlier one; `current` marks the one the marks come from.
 */
export function useSubmissionResults(id: string | undefined) {
  return useQuery({
    queryKey: keys.results(id ?? ""),
    queryFn: ({ signal }) =>
      api.submissions.results(id!, queryRequest({ signal })),
    select: (res) => res.data,
    enabled: isUuid(id),
  });
}

/**
 * Submits files for assessment through the backend, which alone executes code. Each
 * call gets its own idempotency key, so the request layer's retries never submit
 * twice.
 */
export function useSubmitExercise() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateSubmissionBody) =>
      api.submissions.create(body, { idempotencyKey: crypto.randomUUID() }),
    onSuccess: (response) => {
      queryClient.setQueryData(keys.detail(response.data.id), response);
      void queryClient.invalidateQueries({ queryKey: keys.all() });
      // The backend records the attempt on the learner's progress straight away.
      void queryClient.invalidateQueries({
        queryKey: queryKeys.progress.all(),
      });
    },
  });
}

/** Cancels an attempt that hasn't finished executing. */
export function useCancelSubmission() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.submissions.cancel(id),
    onSettled: () => queryClient.invalidateQueries({ queryKey: keys.all() }),
  });
}
