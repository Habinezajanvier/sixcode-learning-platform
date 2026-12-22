import { mockResponse, notFound, writeLessonProgress } from "../mock/db";
import * as mock from "../mock/learning.queries";

// Served from the mock database until the backend ships. Each method keeps the
// signature its axios call will have, so only these bodies change at the swap.
export default {
  /** Every learning path, with course counts and the learner's progress. */
  paths: (): Promise<ServerResponse<ILearningPathSummary[]>> =>
    mockResponse(mock.listPaths),

  /** One learning path and its ordered courses. */
  path: (slug: string): Promise<ServerResponse<ILearningPathDetail>> =>
    mockResponse(() => mock.getPath(slug)),

  /** One course and its module → lesson outline. */
  course: (slug: string): Promise<ServerResponse<ICourseDetail>> =>
    mockResponse(() => mock.getCourse(slug)),

  /** One lesson's content, exercises and neighbours. */
  lesson: (
    courseSlug: string,
    lessonSlug: string,
  ): Promise<ServerResponse<ILessonDetail>> =>
    mockResponse(() => mock.getLesson(courseSlug, lessonSlug)),

  /** One exercise with its starter files. */
  exercise: (id: number): Promise<ServerResponse<IExerciseDetail>> =>
    mockResponse(() => mock.getExercise(id)),

  /** Marks a lesson complete for the signed-in learner. */
  completeLesson: (
    lessonId: number,
  ): Promise<ServerResponse<ILessonProgress>> =>
    mockResponse(() =>
      mock.lessonExists(lessonId)
        ? writeLessonProgress(lessonId)
        : notFound("Lesson"),
    ),
};
