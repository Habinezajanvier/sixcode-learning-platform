/** URL builders for the learning section, so links and route patterns stay in step. */
export const learnPaths = {
  dashboard: () => "/learn",
  catalog: () => "/learn/paths",
  progress: () => "/learn/progress",
  path: (id: string) => `/learn/paths/${id}`,
  course: (id: string) => `/learn/courses/${id}`,
  lesson: (courseId: string, lessonId: string) =>
    `/learn/courses/${courseId}/lessons/${lessonId}`,
  exercises: () => "/learn/exercises",
  exercise: (id: string) => `/learn/exercises/${id}`,
  contests: () => "/learn/contests",
  contest: (id: string) => `/learn/contests/${id}`,
  contestLeaderboard: (id: string) => `/learn/contests/${id}/leaderboard`,
  manage: () => "/learn/manage",
  managePath: (id: string) => `/learn/manage/paths/${id}`,
  manageCourse: (id: string) => `/learn/manage/courses/${id}`,
  manageLesson: (id: string) => `/learn/manage/lessons/${id}`,
  newLesson: (moduleId: string) =>
    `/learn/manage/lessons/new?module=${encodeURIComponent(moduleId)}`,
  manageExercises: () => "/learn/manage/exercises",
  manageExercise: (id: string) => `/learn/manage/exercises/${id}`,
  executionProfiles: () => "/learn/manage/execution-profiles",
  executionProfile: (id: string) => `/learn/manage/execution-profiles/${id}`,
  manageContests: () => "/learn/manage/contests",
  manageContest: (id: string) => `/learn/manage/contests/${id}`,
  newContest: () => "/learn/manage/contests/new",
  assessmentProfiles: () => "/learn/manage/assessment-profiles",
  assessmentProfile: (id: string) => `/learn/manage/assessment-profiles/${id}`,
  newExercise: (moduleId: string) =>
    `/learn/manage/exercises/new?module=${encodeURIComponent(moduleId)}`,
  contestExercise: (contestId: string, contestExerciseId: string) =>
    `/learn/contests/${contestId}/exercises/${contestExerciseId}`,
};

/** A count with its noun, pluralised with a trailing "s" — "1 module", "2 modules". */
export function pluralize(count: number, noun: string): string {
  return `${count} ${noun}${count === 1 ? "" : "s"}`;
}

const LANGUAGE_NAMES: Record<string, string> = {
  javascript: "JavaScript",
  typescript: "TypeScript",
  python: "Python",
  sql: "SQL",
  java: "Java",
  c: "C",
  cpp: "C++",
  csharp: "C#",
  go: "Go",
  html: "HTML",
  css: "CSS",
};

/**
 * Display name for an execution profile's language, e.g. "Python 3.12". Profiles
 * name languages freely, so unknown ones are shown capitalised rather than hidden.
 */
export function languageLabel(language: string, version?: string | null) {
  const name =
    LANGUAGE_NAMES[language.toLowerCase()] ??
    language.charAt(0).toUpperCase() + language.slice(1);
  return version ? `${name} ${version}` : name;
}

/** Distinct display names for an exercise's languages, in the order given. */
export function languageNames(languages: string[]) {
  return [...new Set(languages.map((language) => languageLabel(language)))];
}

/** A module with its lessons in reading order. */
export interface IModuleOutline extends IModule {
  lessons: ILessonSummary[];
}

/** A course with every module's lessons — composed client-side from several endpoints. */
export interface ICourseOutline extends ICourseDetail {
  modules: IModuleOutline[];
}

/** Ids of the lessons the learner has completed; opened-only lessons do not count. */
export function completedLessonIds(rows: ILessonProgress[]): Set<string> {
  return new Set(
    rows.filter((row) => row.status === "completed").map((row) => row.lessonId),
  );
}

/** Each opened lesson's status, by lesson id; lessons never opened are absent. */
export function lessonStatuses(
  rows: ILessonProgress[],
): Map<string, LessonProgressStatus> {
  return new Map(rows.map((row) => [row.lessonId, row.status]));
}

/** The first unfinished lesson in reading order, or the first lesson once all are done. */
export function nextLesson(
  outline: ICourseOutline,
  completed: Set<string>,
): ILessonSummary | undefined {
  const lessons = outline.modules.flatMap((m) => m.lessons);
  return lessons.find((l) => !completed.has(l.id)) ?? lessons[0];
}

/**
 * Where a lesson sits in its course: its module (and that module's one-based
 * number), its reading-order neighbours, and the module the next lesson opens
 * when it crosses a module boundary.
 */
export function lessonContext(outline: ICourseOutline, lessonId: string) {
  const lessons = outline.modules.flatMap((m) => m.lessons);
  const index = lessons.findIndex((l) => l.id === lessonId);
  const moduleOf = (lesson?: ILessonSummary) =>
    lesson &&
    outline.modules.findIndex((m) => m.lessons.some((l) => l.id === lesson.id));
  const moduleIndex = moduleOf(lessons[index]) ?? -1;
  const next = index >= 0 ? lessons[index + 1] : undefined;
  const nextModuleIndex = moduleOf(next) ?? -1;

  return {
    module: outline.modules[moduleIndex],
    moduleNumber: moduleIndex >= 0 ? moduleIndex + 1 : undefined,
    previous: index > 0 ? lessons[index - 1] : undefined,
    next,
    nextModule:
      nextModuleIndex !== moduleIndex
        ? outline.modules[nextModuleIndex]
        : undefined,
  };
}
