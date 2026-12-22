import { db, notFound, readProgress } from "./db";

const ref = ({ slug, title }: EntityRef): EntityRef => ({ slug, title });

const completedIds = () => new Set(readProgress().map((row) => row.lessonId));

const modulesOf = (courseId: number) =>
  db.modules.filter((m) => m.courseId === courseId);

const lessonsOf = (moduleId: number) =>
  db.lessons.filter((l) => l.moduleId === moduleId);

const exercisesOf = (lessonId: number) =>
  db.exercises.filter((e) => e.lessonId === lessonId);

/** Lessons of a course in reading order: by module position, then lesson position. */
const courseLessons = (courseId: number) =>
  modulesOf(courseId).flatMap((m) => lessonsOf(m.id));

const courseOfLesson = (lesson: ILesson) => {
  const module = db.modules.find((m) => m.id === lesson.moduleId)!;
  return { module, course: db.courses.find((c) => c.id === module.courseId)! };
};

function toCourseSummary(course: ICourse, done: Set<number>): ICourseSummary {
  const lessons = courseLessons(course.id);
  return {
    ...course,
    moduleCount: modulesOf(course.id).length,
    lessonCount: lessons.length,
    exerciseCount: lessons.flatMap((l) => exercisesOf(l.id)).length,
    completedLessonCount: lessons.filter((l) => done.has(l.id)).length,
  };
}

function toPathSummary(
  path: ILearningPath,
  done: Set<number>,
): ILearningPathSummary {
  const courses = db.courses.filter((c) => c.pathId === path.id);
  const lessons = courses.flatMap((c) => courseLessons(c.id));
  return {
    ...path,
    courseCount: courses.length,
    lessonCount: lessons.length,
    completedLessonCount: lessons.filter((l) => done.has(l.id)).length,
  };
}

/** Every learning path with its course and progress counts. */
export function listPaths(): ILearningPathSummary[] {
  const done = completedIds();
  return db.paths.map((path) => toPathSummary(path, done));
}

/** A learning path with its ordered courses. */
export function getPath(slug: string): ILearningPathDetail {
  const path = db.paths.find((p) => p.slug === slug) ?? notFound("Path");
  const done = completedIds();
  return {
    ...toPathSummary(path, done),
    courses: db.courses
      .filter((c) => c.pathId === path.id)
      .map((c) => toCourseSummary(c, done)),
  };
}

/** A course with its full module → lesson outline and the learner's progress. */
export function getCourse(slug: string): ICourseDetail {
  const course = db.courses.find((c) => c.slug === slug) ?? notFound("Course");
  const done = completedIds();
  const path = db.paths.find((p) => p.id === course.pathId)!;

  return {
    ...toCourseSummary(course, done),
    path: ref(path),
    modules: modulesOf(course.id).map((module) => ({
      ...module,
      lessons: lessonsOf(module.id).map(({ content: _, ...lesson }) => ({
        ...lesson,
        exerciseCount: exercisesOf(lesson.id).length,
        completed: done.has(lesson.id),
      })),
    })),
  };
}

/** A lesson's content, its exercises and its neighbours in the course. */
export function getLesson(
  courseSlug: string,
  lessonSlug: string,
): ILessonDetail {
  const course =
    db.courses.find((c) => c.slug === courseSlug) ?? notFound("Course");
  const lessons = courseLessons(course.id);
  const index = lessons.findIndex((l) => l.slug === lessonSlug);
  if (index === -1) notFound("Lesson");

  const lesson = lessons[index];
  const module = db.modules.find((m) => m.id === lesson.moduleId)!;
  const previous = lessons[index - 1];
  const next = lessons[index + 1];

  return {
    ...lesson,
    completed: completedIds().has(lesson.id),
    course: ref(course),
    module: { id: module.id, title: module.title },
    exercises: exercisesOf(lesson.id).map(
      ({ id, title, prompt, difficulty, language }) => ({
        id,
        title,
        prompt,
        difficulty,
        language,
      }),
    ),
    previous: previous ? ref(previous) : null,
    next: next ? ref(next) : null,
  };
}

/** An exercise with its starter files and the lesson it practises. */
export function getExercise(id: number): IExerciseDetail {
  const exercise =
    db.exercises.find((e) => e.id === id) ?? notFound("Exercise");
  const lesson = db.lessons.find((l) => l.id === exercise.lessonId)!;
  const { course } = courseOfLesson(lesson);
  return { ...exercise, course: ref(course), lesson: ref(lesson) };
}

/** Whether a lesson id exists — guards progress writes against stale ids. */
export function lessonExists(id: number): boolean {
  return db.lessons.some((l) => l.id === id);
}
