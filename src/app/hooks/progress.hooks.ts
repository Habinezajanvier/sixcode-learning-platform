import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "@/app/lib/api";
import { queryRequest } from "@/app/lib/api/request";
import { isUuid } from "@/app/lib/ids";
import { completedLessonIds } from "@/app/lib/learning";
import { queryKeys } from "@/app/lib/queryKeys";
import { useNotification } from "@/app/context/notificationContext";

const keys = queryKeys.progress;

/** The learner's totals for a path, with a per-course breakdown. */
export function useLearningPathProgress(id: string | undefined) {
  return useQuery({
    queryKey: keys.path(id ?? ""),
    queryFn: ({ signal }) =>
      api.progress.learningPath(id!, queryRequest({ signal })),
    select: (res) => res.data,
    enabled: isUuid(id),
  });
}

/** The learner's totals for a course, with a per-module breakdown. */
export function useCourseProgress(id: string | undefined) {
  return useQuery({
    queryKey: keys.course(id ?? ""),
    queryFn: ({ signal }) => api.progress.course(id!, queryRequest({ signal })),
    select: (res) => res.data,
    enabled: isUuid(id),
  });
}

/** Ids of the lessons in a course the learner has completed. */
export function useCompletedLessons(courseId: string | undefined) {
  const scope = { courseId };
  return useQuery({
    queryKey: keys.lessons(scope),
    queryFn: ({ signal }) =>
      api.progress.lessons(scope, queryRequest({ signal })),
    select: (res) => completedLessonIds(res.data),
    enabled: isUuid(courseId),
  });
}

/** Marks a lesson complete. Counts appear on paths, courses and modules, so all progress refetches. */
export function useCompleteLesson() {
  const queryClient = useQueryClient();
  const { notify } = useNotification();

  return useMutation({
    mutationFn: (lessonId: string) =>
      api.progress.updateLesson(lessonId, "completed"),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: keys.all() });
      notify("Lesson marked complete", "success");
    },
  });
}
