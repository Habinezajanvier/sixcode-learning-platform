import { useEffect, useEffectEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "@/app/lib/api";
import { queryRequest } from "@/app/lib/api/request";
import { isUuid } from "@/app/lib/ids";
import { completedLessonIds, lessonStatuses } from "@/app/lib/learning";
import { queryKeys } from "@/app/lib/queryKeys";
import { useNotification } from "@/app/context/notificationContext";

const keys = queryKeys.progress;

/** The learner's enrollments, most recently active first. */
export function useEnrollments() {
  return useQuery({
    queryKey: keys.enrollments(),
    queryFn: ({ signal }) => api.progress.enrollments(queryRequest({ signal })),
    select: (res) => res.data,
  });
}

/** Every lesson the learner has opened or completed, across the catalog. */
export function useLessonProgress() {
  const scope = {};
  return useQuery({
    queryKey: keys.lessons(scope),
    queryFn: ({ signal }) =>
      api.progress.lessons(scope, queryRequest({ signal })),
    select: (res) => res.data,
  });
}

/** Every exercise the learner has attempted, across the catalog. */
export function useExerciseProgress() {
  const scope = {};
  return useQuery({
    queryKey: keys.exercises(scope),
    queryFn: ({ signal }) =>
      api.progress.exercises(scope, queryRequest({ signal })),
    select: (res) => res.data,
  });
}

/** The learner's attempts at a module's exercises, keyed by exercise id. */
export function useModuleExerciseProgress(moduleId: string | undefined) {
  const scope = { moduleId };
  return useQuery({
    queryKey: keys.exercises(scope),
    queryFn: ({ signal }) =>
      api.progress.exercises(scope, queryRequest({ signal })),
    select: (res) => new Map(res.data.map((row) => [row.exerciseId, row])),
    enabled: isUuid(moduleId),
  });
}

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

/** Each opened lesson's status in a course; shares its request with `useCompletedLessons`. */
export function useLessonStatuses(courseId: string | undefined) {
  const scope = { courseId };
  return useQuery({
    queryKey: keys.lessons(scope),
    queryFn: ({ signal }) =>
      api.progress.lessons(scope, queryRequest({ signal })),
    select: (res) => lessonStatuses(res.data),
    enabled: isUuid(courseId),
  });
}

/**
 * Records that the learner opened a lesson, once per lesson shown. `ready` waits
 * for the lesson's current status, which tells a first visit from a return.
 * Silent: a missed visit costs nothing the learner would notice.
 */
export function useRecordLessonVisit(
  lessonId: string | undefined,
  status: LessonProgressStatus | undefined,
  ready: boolean,
) {
  const queryClient = useQueryClient();
  const { mutate } = useMutation({
    mutationFn: ({ id }: { id: string; first: boolean }) =>
      api.progress.updateLesson(id, "in_progress", { silent: true }),
    onSuccess: (_, { first }) => {
      // A first visit adds an "in progress" row other screens show; later visits only move timestamps.
      if (first) void queryClient.invalidateQueries({ queryKey: keys.all() });
    },
  });
  const visit = useEffectEvent((id: string) => mutate({ id, first: !status }));

  useEffect(() => {
    if (ready && lessonId && isUuid(lessonId)) visit(lessonId);
  }, [lessonId, ready]);
}

/** Marks a lesson complete. Counts appear on paths, courses, modules and the dashboard, so all of them refetch. */
export function useCompleteLesson() {
  const queryClient = useQueryClient();
  const { notify } = useNotification();

  return useMutation({
    mutationFn: (lessonId: string) =>
      api.progress.updateLesson(lessonId, "completed"),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: keys.all() });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.dashboard.all(),
      });
      notify("Lesson marked complete", "success");
    },
  });
}

/** Joining or leaving a path changes enrollments, path progress and the dashboard. */
function useInvalidateEnrollment() {
  const queryClient = useQueryClient();
  return () => {
    void queryClient.invalidateQueries({ queryKey: keys.all() });
    void queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all() });
  };
}

/** Enrolls the learner in a published path; joining again reactivates a path they left. */
export function useEnroll() {
  const invalidate = useInvalidateEnrollment();
  const { notify } = useNotification();

  return useMutation({
    mutationFn: (learningPathId: string) => api.progress.enroll(learningPathId),
    onSuccess: () => {
      invalidate();
      notify("You've joined this learning path", "success");
    },
  });
}

/** Leaves a path. Lesson and exercise progress stay, so rejoining picks up where the learner was. */
export function useLeavePath() {
  const invalidate = useInvalidateEnrollment();
  const { notify } = useNotification();

  return useMutation({
    mutationFn: (learningPathId: string) =>
      api.progress.dropEnrollment(learningPathId),
    onSuccess: () => {
      invalidate();
      notify("You've left this learning path", "success");
    },
  });
}
