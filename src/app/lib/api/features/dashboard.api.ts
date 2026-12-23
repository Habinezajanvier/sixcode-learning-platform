import type { RequestOptions } from "../request";

// SAMPLE DATA. The backend has no endpoints for these yet, so each method resolves
// fixed rows in the proposed contract's shape after a short delay, letting the
// dashboard render its real loading and filled states. Replace each body with the
// axios call once the endpoint exists; the hooks and components stay as they are,
// apart from dropping their "Sample data" badge.

const SAMPLE_LATENCY_MS = 300;
const HOUR = 60 * 60 * 1000;

const ago = (hours: number) =>
  new Date(Date.now() - hours * HOUR).toISOString();

async function sample<T>(
  data: T,
  { signal }: RequestOptions,
): Promise<ServerResponse<T>> {
  await new Promise((resolve) => setTimeout(resolve, SAMPLE_LATENCY_MS));
  if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
  return { success: true, data };
}

const progress = (
  completedLessons: number,
  totalLessons: number,
  passedExercises: number,
  totalExercises: number,
  percentage: number,
): IProgressSummary => ({
  completedLessons,
  totalLessons,
  passedExercises,
  totalExercises,
  percentage,
});

export default {
  /** Sample data — proposed `GET /progress/recent-courses`. */
  recentCourses: (options: RequestOptions = {}) =>
    sample<IRecentCourse[]>(
      [
        {
          course: { id: "sample-course-1", title: "JavaScript Basics" },
          learningPath: { id: "sample-path-1", title: "Frontend Foundations" },
          lastAccessedAt: ago(2),
          progress: progress(7, 12, 3, 8, 50),
        },
        {
          course: { id: "sample-course-2", title: "Working with the DOM" },
          learningPath: { id: "sample-path-1", title: "Frontend Foundations" },
          lastAccessedAt: ago(26),
          progress: progress(2, 10, 0, 6, 12),
        },
        {
          course: { id: "sample-course-3", title: "Python Fundamentals" },
          learningPath: { id: "sample-path-2", title: "Backend with Python" },
          lastAccessedAt: ago(24 * 5),
          progress: progress(14, 14, 9, 9, 100),
        },
      ],
      options,
    ),

  /** Sample data — proposed `GET /progress/recommendations`. */
  recommendations: (options: RequestOptions = {}) =>
    sample<IRecommendation[]>(
      [
        {
          kind: "lesson",
          id: "sample-lesson-1",
          title: "Loops and iteration",
          reason: "Next lesson in the course you're taking",
          context: "JavaScript Basics",
        },
        {
          kind: "exercise",
          id: "sample-exercise-1",
          title: "FizzBuzz",
          reason: "You attempted this twice without passing",
          context: "JavaScript Basics",
        },
        {
          kind: "course",
          id: "sample-course-2",
          title: "Working with the DOM",
          reason: "Continues where your last course left off",
          context: "Frontend Foundations",
        },
      ],
      options,
    ),
};
