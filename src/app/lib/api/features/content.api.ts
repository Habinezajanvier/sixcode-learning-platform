import axiosInstance from "../axios";
import type { RequestOptions } from "../request";

/** Writes to one kind of learning content; reads go through `learning.api`. */
function resource<TEntity, TCreate, TUpdate = Partial<TCreate>>(url: string) {
  return {
    create: async (
      body: TCreate,
      options: RequestOptions = {},
    ): Promise<ServerResponse<TEntity>> => {
      const { data } = await axiosInstance.post<ServerResponse<TEntity>>(
        url,
        body,
        options,
      );
      return data;
    },
    update: async (
      id: string,
      body: TUpdate,
      options: RequestOptions = {},
    ): Promise<ServerResponse<TEntity>> => {
      const { data } = await axiosInstance.patch<ServerResponse<TEntity>>(
        `${url}/${id}`,
        body,
        options,
      );
      return data;
    },
    /** Deletes it and, through the backend's cascade, everything under it. */
    remove: async (id: string, options: RequestOptions = {}): Promise<void> => {
      await axiosInstance.delete(`${url}/${id}`, options);
    },
  };
}

/** Authoring endpoints for learning content and exercises (`academy` permission). */
export default {
  paths: resource<ILearningPath, LearningPathBody>("/learning-paths"),
  courses: resource<ICourse, CourseBody>("/courses"),
  modules: resource<IModule, ModuleBody>("/modules"),
  lessons: resource<ILesson, LessonBody>("/lessons"),
  exercises: resource<IManagedExercise, ExerciseBody>("/exercises"),
  /** One exercise's languages; a language's profile can't change once added. */
  exerciseLanguages: (exerciseId: string) =>
    resource<
      IExerciseLanguage,
      ExerciseLanguageBody,
      Omit<Partial<ExerciseLanguageBody>, "executionProfileId">
    >(`/exercises/${exerciseId}/languages`),
  /** One exercise's starter files, per language or shared. */
  exerciseFiles: (exerciseId: string) =>
    resource<IExerciseFile, ExerciseFileBody>(`/exercises/${exerciseId}/files`),
};
