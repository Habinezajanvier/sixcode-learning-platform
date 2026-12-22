import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "@/app/lib/api";
import { queryKeys } from "@/app/lib/queryKeys";
import { useNotification } from "@/app/context/notificationContext";

/** Every learning path, with the learner's progress through each. */
export function useLearningPaths() {
  return useQuery({
    queryKey: queryKeys.learning.paths(),
    queryFn: () => api.learning.paths(),
    select: (res) => res.data,
  });
}

/** One learning path and its courses. */
export function useLearningPath(slug: string) {
  return useQuery({
    queryKey: queryKeys.learning.path(slug),
    queryFn: () => api.learning.path(slug),
    select: (res) => res.data,
  });
}

/** One course with its module → lesson outline. */
export function useCourse(slug: string) {
  return useQuery({
    queryKey: queryKeys.learning.course(slug),
    queryFn: () => api.learning.course(slug),
    select: (res) => res.data,
  });
}

/** One lesson's content, exercises and neighbours. */
export function useLesson(courseSlug: string, lessonSlug: string) {
  return useQuery({
    queryKey: queryKeys.learning.lesson(courseSlug, lessonSlug),
    queryFn: () => api.learning.lesson(courseSlug, lessonSlug),
    select: (res) => res.data,
  });
}

/** One exercise with its starter files. Disabled until the id parses. */
export function useExercise(id: number) {
  return useQuery({
    queryKey: queryKeys.learning.exercise(id),
    queryFn: () => api.learning.exercise(id),
    select: (res) => res.data,
    enabled: Number.isInteger(id),
  });
}

/**
 * Marks a lesson complete. Progress counts appear on paths, courses and lessons, so
 * the whole learning domain is invalidated.
 */
export function useCompleteLesson() {
  const queryClient = useQueryClient();
  const { notify } = useNotification();

  return useMutation({
    mutationFn: (lessonId: number) => api.learning.completeLesson(lessonId),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.learning.all(),
      });
      notify("Lesson marked complete", "success");
    },
  });
}
