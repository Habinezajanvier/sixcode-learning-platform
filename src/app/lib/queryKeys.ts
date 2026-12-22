/**
 * Centralised query key factory. Every feature registers its keys here so cache
 * invalidation stays consistent across hooks.
 */
export const queryKeys = {
  auth: {
    me: () => ["auth", "me"] as const,
  },
  learning: {
    all: () => ["learning"] as const,
    paths: () => ["learning", "paths"] as const,
    path: (slug: string) => ["learning", "paths", slug] as const,
    course: (slug: string) => ["learning", "courses", slug] as const,
    lesson: (courseSlug: string, lessonSlug: string) =>
      ["learning", "courses", courseSlug, "lessons", lessonSlug] as const,
    exercise: (id: number) => ["learning", "exercises", id] as const,
  },
};
