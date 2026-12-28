import type { StatusTone } from "@/app/components/ui/types/status-badge";

/** A status worded for the learner, ready for `<StatusBadge>`. */
export interface StatusView {
  tone: StatusTone;
  label: string;
}

/** How the learner's place in a path reads; no enrollment, or a dropped one, means not joined. */
export function enrollmentStatus(enrollment: IEnrollment | null | undefined) {
  switch (enrollment?.status) {
    case "active":
      return { tone: "info", label: "Enrolled" } satisfies StatusView;
    case "completed":
      return { tone: "success", label: "Completed" } satisfies StatusView;
    default:
      return { tone: "neutral", label: "Not enrolled" } satisfies StatusView;
  }
}

/** Whether the learner counts as enrolled: active or completed, not dropped. */
export function isEnrolled(enrollment: IEnrollment | null | undefined) {
  return enrollment?.status === "active" || enrollment?.status === "completed";
}

/** A course's or module's state, read from the backend's percentage. */
export function progressStatus(progress: IProgressSummary): StatusView {
  if (progress.percentage >= 100)
    return { tone: "success", label: "Completed" };
  if (progress.percentage > 0) return { tone: "info", label: "In progress" };
  return { tone: "neutral", label: "Not started" };
}

/** A lesson's state; no progress row means the learner hasn't opened it. */
export function lessonStatus(
  status: LessonProgressStatus | undefined,
): StatusView {
  if (status === "completed") return { tone: "success", label: "Completed" };
  if (status === "in_progress") return { tone: "info", label: "In progress" };
  return { tone: "neutral", label: "Not started" };
}

/** An exercise's state for the learner; `undefined` when they have never attempted it. */
export function exerciseStatus(
  progress: Pick<IExerciseProgress, "status"> | null | undefined,
): StatusView | undefined {
  if (progress?.status === "passed")
    return { tone: "success", label: "Passed" };
  if (progress?.status === "attempted")
    return { tone: "info", label: "Attempted" };
  return undefined;
}

/**
 * The course to send the learner to: the first unfinished one in path order,
 * or `undefined` when every course is done. The backend lists courses in order.
 */
export function nextCourse(progress: ILearningPathProgress) {
  return progress.courses.find((course) => course.percentage < 100);
}
