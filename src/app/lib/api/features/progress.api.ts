import axiosInstance from "../axios";
import type { RequestOptions } from "../request";

const url = "/progress";

// Every route is scoped to the signed-in learner by the bearer token.
export default {
  /** The learner's enrollments, most recently active first. */
  enrollments: async (
    options: RequestOptions = {},
  ): Promise<ServerResponse<IEnrollmentWithPath[]>> => {
    const { data } = await axiosInstance.get<
      ServerResponse<IEnrollmentWithPath[]>
    >(`${url}/enrollments`, options);
    return data;
  },

  /** Enrolls in a published path; re-enrolling reactivates a dropped enrollment. */
  enroll: async (
    learningPathId: string,
  ): Promise<ServerResponse<IEnrollment>> => {
    const { data } = await axiosInstance.post<ServerResponse<IEnrollment>>(
      `${url}/enrollments`,
      { learningPathId },
    );
    return data;
  },

  dropEnrollment: async (learningPathId: string): Promise<void> => {
    await axiosInstance.delete(`${url}/enrollments/${learningPathId}`);
  },

  /** Path totals with a per-course breakdown, counting published content only. */
  learningPath: async (
    learningPathId: string,
    options: RequestOptions = {},
  ): Promise<ServerResponse<ILearningPathProgress>> => {
    const { data } = await axiosInstance.get<
      ServerResponse<ILearningPathProgress>
    >(`${url}/learning-paths/${learningPathId}`, options);
    return data;
  },

  /** Course totals with a per-module breakdown. */
  course: async (
    courseId: string,
    options: RequestOptions = {},
  ): Promise<ServerResponse<ICourseProgress>> => {
    const { data } = await axiosInstance.get<ServerResponse<ICourseProgress>>(
      `${url}/courses/${courseId}`,
      options,
    );
    return data;
  },

  /** Lessons the learner has opened or completed — one row each, not paginated. */
  lessons: async (
    params: IProgressScope = {},
    options: RequestOptions = {},
  ): Promise<ServerResponse<ILessonProgress[]>> => {
    const { data } = await axiosInstance.get<ServerResponse<ILessonProgress[]>>(
      `${url}/lessons`,
      { params, ...options },
    );
    return data;
  },

  /** Records a visit or a completion; completing never reverts to in progress. */
  updateLesson: async (
    lessonId: string,
    status: LessonProgressStatus,
    options: RequestOptions = {},
  ): Promise<ServerResponse<ILessonProgress>> => {
    const { data } = await axiosInstance.put<ServerResponse<ILessonProgress>>(
      `${url}/lessons/${lessonId}`,
      { status },
      options,
    );
    return data;
  },

  /** Exercises the learner has attempted, with attempts and best score. */
  exercises: async (
    params: IProgressScope = {},
    options: RequestOptions = {},
  ): Promise<ServerResponse<IExerciseProgress[]>> => {
    const { data } = await axiosInstance.get<
      ServerResponse<IExerciseProgress[]>
    >(`${url}/exercises`, { params, ...options });
    return data;
  },
};
