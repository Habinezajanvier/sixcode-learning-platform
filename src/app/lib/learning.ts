/** Display names for exercise and snippet languages. */
export const LANGUAGE_LABELS: Record<CodeLanguage, string> = {
  javascript: "JavaScript",
  typescript: "TypeScript",
  python: "Python",
  sql: "SQL",
};

/** URL builders for the learning section, so links and route patterns stay in step. */
export const learnPaths = {
  index: () => "/learn",
  path: (slug: string) => `/learn/paths/${slug}`,
  course: (slug: string) => `/learn/courses/${slug}`,
  lesson: (courseSlug: string, lessonSlug: string) =>
    `/learn/courses/${courseSlug}/lessons/${lessonSlug}`,
  exercise: (id: number) => `/learn/exercises/${id}`,
};

/** A count with its noun, pluralised with a trailing "s" — "1 module", "2 modules". */
export function pluralize(count: number, noun: string): string {
  return `${count} ${noun}${count === 1 ? "" : "s"}`;
}

/** Share of lessons completed, as a whole percentage; 0 when there are none. */
export function completionPercent(completed: number, total: number): number {
  return total === 0 ? 0 : Math.round((completed / total) * 100);
}

/** The first unfinished lesson in reading order, or the first lesson once all are done. */
export function nextLesson(course: ICourseDetail): ILessonSummary | undefined {
  const lessons = course.modules.flatMap((m) => m.lessons);
  return lessons.find((l) => !l.completed) ?? lessons[0];
}
