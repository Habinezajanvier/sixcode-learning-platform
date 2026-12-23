import axiosInstance from "../axios";
import { fetchAllPages, MAX_PAGE_SIZE, type RequestOptions } from "../request";

/** Lists default to newest first; the catalog reads in authored order. */
const BY_POSITION = { orderBy: "position", orderType: "asc" } as const;

export default {
  /** One page of learning paths. */
  learningPaths: async (
    params: LearningPathQuery = {},
    options: RequestOptions = {},
  ): Promise<PaginatedResult<ILearningPath>> => {
    const { data } = await axiosInstance.get<PaginatedResult<ILearningPath>>(
      "/learning-paths",
      { params, ...options },
    );
    return data;
  },

  learningPath: async (
    id: string,
    options: RequestOptions = {},
  ): Promise<ServerResponse<ILearningPath>> => {
    const { data } = await axiosInstance.get<ServerResponse<ILearningPath>>(
      `/learning-paths/${id}`,
      options,
    );
    return data;
  },

  /** One page of courses, in path order unless `params` says otherwise. */
  courses: async (
    params: CourseQuery = {},
    options: RequestOptions = {},
  ): Promise<PaginatedResult<ICourse>> => {
    const { data } = await axiosInstance.get<PaginatedResult<ICourse>>(
      "/courses",
      { params: { ...BY_POSITION, ...params }, ...options },
    );
    return data;
  },

  /** A course with its ordered modules. */
  course: async (
    id: string,
    options: RequestOptions = {},
  ): Promise<ServerResponse<ICourseDetail>> => {
    const { data } = await axiosInstance.get<ServerResponse<ICourseDetail>>(
      `/courses/${id}`,
      options,
    );
    return data;
  },

  /**
   * A module's own fields. The endpoint also embeds the module's lessons and every
   * exercise regardless of publication; neither is typed, so neither is read.
   */
  module: async (
    id: string,
    options: RequestOptions = {},
  ): Promise<ServerResponse<IModule>> => {
    const { data } = await axiosInstance.get<ServerResponse<IModule>>(
      `/modules/${id}`,
      options,
    );
    return data;
  },

  /** Every lesson of a module in reading order, across as many pages as it takes. */
  moduleLessons: (
    moduleId: string,
    options: RequestOptions = {},
  ): Promise<ILessonSummary[]> =>
    fetchAllPages(async (page) => {
      const { data } = await axiosInstance.get<PaginatedResult<ILessonSummary>>(
        "/lessons",
        {
          params: { ...BY_POSITION, moduleId, page, limit: MAX_PAGE_SIZE },
          ...options,
        },
      );
      return data;
    }),

  lesson: async (
    id: string,
    options: RequestOptions = {},
  ): Promise<ServerResponse<ILesson>> => {
    const { data } = await axiosInstance.get<ServerResponse<ILesson>>(
      `/lessons/${id}`,
      options,
    );
    return data;
  },

  /** One page of exercises; the backend hides unpublished and contest-only ones from learners. */
  exercises: async (
    params: ExerciseQuery = {},
    options: RequestOptions = {},
  ): Promise<PaginatedResult<IExercise>> => {
    const { data } = await axiosInstance.get<PaginatedResult<IExercise>>(
      "/exercises",
      { params: { ...BY_POSITION, ...params }, ...options },
    );
    return data;
  },

  /** An exercise with its languages and starter files. */
  exercise: async (
    id: string,
    options: RequestOptions = {},
  ): Promise<ServerResponse<IExerciseDetail>> => {
    const { data } = await axiosInstance.get<ServerResponse<IExerciseDetail>>(
      `/exercises/${id}`,
      options,
    );
    return data;
  },
};
