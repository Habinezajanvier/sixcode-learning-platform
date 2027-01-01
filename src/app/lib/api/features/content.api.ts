import { resource } from "../resource";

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
