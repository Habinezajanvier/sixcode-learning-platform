import {
  keepPreviousData,
  useInfiniteQuery,
  useQueries,
  useQuery,
} from "@tanstack/react-query";
import api from "@/app/lib/api";
import { fetchAllPages, queryRequest } from "@/app/lib/api/request";
import { isUuid } from "@/app/lib/ids";
import type { ICourseOutline } from "@/app/lib/learning";
import { queryKeys } from "@/app/lib/queryKeys";

const keys = queryKeys.learning;

/** One page of learning paths; the previous page stays on screen while the next loads. */
export function useLearningPaths(query: LearningPathQuery) {
  return useQuery({
    queryKey: keys.paths(query),
    queryFn: ({ signal }) =>
      api.learning.learningPaths(query, queryRequest({ signal })),
    placeholderData: keepPreviousData,
  });
}

/** Every learning path the user can see, by title, for pickers that must offer them all. */
export function useAllLearningPaths() {
  return useQuery({
    queryKey: keys.allPaths(),
    queryFn: ({ signal }) =>
      fetchAllPages((page) =>
        api.learning.learningPaths(
          { page, limit: 100, orderBy: "title", orderType: "asc" },
          queryRequest({ signal }),
        ),
      ),
  });
}

/** One learning path. Disabled until the id is a UUID. */
export function useLearningPath(id: string | undefined) {
  return useQuery({
    queryKey: keys.path(id ?? ""),
    queryFn: ({ signal }) =>
      api.learning.learningPath(id!, queryRequest({ signal })),
    select: (res) => res.data,
    enabled: isUuid(id),
  });
}

/** One page of courses matching `query`. */
export function useCourses(query: CourseQuery, enabled = true) {
  return useQuery({
    queryKey: keys.courses(query),
    queryFn: ({ signal }) =>
      api.learning.courses(query, queryRequest({ signal })),
    enabled,
  });
}

/** One course with its ordered modules. */
export function useCourse(id: string | undefined) {
  return useQuery({
    queryKey: keys.course(id ?? ""),
    queryFn: ({ signal }) => api.learning.course(id!, queryRequest({ signal })),
    select: (res) => res.data,
    enabled: isUuid(id),
  });
}

/** One module's own fields — used to find the course an exercise belongs to. */
export function useModule(id: string | undefined) {
  return useQuery({
    queryKey: keys.module(id ?? ""),
    queryFn: ({ signal }) => api.learning.module(id!, queryRequest({ signal })),
    select: (res) => res.data,
    enabled: isUuid(id),
  });
}

/**
 * A course with every module's lessons. The backend has no outline endpoint, so this
 * is the course plus one cached lesson list per module; it settles when all have.
 */
export function useCourseOutline(courseId: string | undefined) {
  const course = useCourse(courseId);
  const modules = course.data?.modules ?? [];

  const lessons = useQueries({
    queries: modules.map((module) => ({
      queryKey: keys.moduleLessons(module.id),
      queryFn: ({ signal }: { signal: AbortSignal }) =>
        api.learning.moduleLessons(module.id, queryRequest({ signal })),
    })),
  });

  const ready = !!course.data && lessons.every((query) => query.data);
  const data: ICourseOutline | undefined = ready
    ? {
        ...course.data,
        modules: modules.map((module, index) => ({
          ...module,
          lessons: lessons[index].data!,
        })),
      }
    : undefined;

  const error =
    course.error ?? lessons.find((query) => query.error)?.error ?? null;

  return {
    data,
    error,
    isPending: !data && !error,
    refetch: () => {
      void course.refetch();
      lessons.forEach((query) => void query.refetch());
    },
  };
}

/** One lesson with its content. */
export function useLesson(id: string | undefined) {
  return useQuery({
    queryKey: keys.lesson(id ?? ""),
    queryFn: ({ signal }) => api.learning.lesson(id!, queryRequest({ signal })),
    select: (res) => res.data,
    enabled: isUuid(id),
  });
}

/** One page of exercises matching `query`; the previous page stays on screen while the next loads. */
export function useExercises(query: ExerciseQuery, enabled = true) {
  return useQuery({
    queryKey: keys.exercises(query),
    queryFn: ({ signal }) =>
      api.learning.exercises(query, queryRequest({ signal })),
    placeholderData: keepPreviousData,
    enabled,
  });
}

/** Exercises matching a query, a page at a time, for pickers that load more on demand. */
export function useExercisePages(
  query: Omit<ExerciseQuery, "page">,
  enabled = true,
) {
  return useInfiniteQuery({
    queryKey: keys.exercisePages(query),
    queryFn: ({ signal, pageParam }) =>
      api.learning.exercises(
        { ...query, page: pageParam },
        queryRequest({ signal }),
      ),
    initialPageParam: 1,
    getNextPageParam: (last) =>
      last.meta.hasNext ? last.meta.page + 1 : undefined,
    select: (result) => result.pages.flatMap((page) => page.data),
    placeholderData: keepPreviousData,
    enabled,
  });
}

/** Every exercise of a course in curriculum order, for moving between them. */
export function useCourseExercises(courseId: string | undefined) {
  return useQuery({
    queryKey: keys.courseExercises(courseId ?? ""),
    queryFn: ({ signal }) =>
      fetchAllPages((page) =>
        api.learning.exercises(
          { courseId, sort: "curriculum", limit: 100, page },
          queryRequest({ signal }),
        ),
      ),
    enabled: isUuid(courseId),
  });
}

/** The languages learners can filter exercises by. */
export function useExerciseLanguages() {
  return useQuery({
    queryKey: keys.exerciseLanguages(),
    queryFn: ({ signal }) =>
      api.learning.exerciseLanguages(queryRequest({ signal })),
    select: (res) => res.data,
    staleTime: 5 * 60_000,
  });
}

/** One exercise with its languages and starter files. */
export function useExercise(id: string | undefined) {
  return useQuery({
    queryKey: keys.exercise(id ?? ""),
    queryFn: ({ signal }) =>
      api.learning.exercise(id!, queryRequest({ signal })),
    select: (res) => res.data,
    enabled: isUuid(id),
  });
}
