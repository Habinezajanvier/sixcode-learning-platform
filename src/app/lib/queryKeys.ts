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
    paths: (query: LearningPathQuery) =>
      ["learning", "paths", "list", query] as const,
    allPaths: () => ["learning", "paths", "list", "all"] as const,
    path: (id: string) => ["learning", "paths", id] as const,
    courses: (query: CourseQuery) =>
      ["learning", "courses", "list", query] as const,
    course: (id: string) => ["learning", "courses", id] as const,
    module: (id: string) => ["learning", "modules", id] as const,
    moduleLessons: (moduleId: string) =>
      ["learning", "modules", moduleId, "lessons"] as const,
    lesson: (id: string) => ["learning", "lessons", id] as const,
    exercises: (query: ExerciseQuery) =>
      ["learning", "exercises", "list", query] as const,
    exercisePages: (query: ExerciseQuery) =>
      ["learning", "exercises", "pages", query] as const,
    exerciseLanguages: () => ["learning", "exercises", "languages"] as const,
    exercise: (id: string) => ["learning", "exercises", id] as const,
    exerciseAssessment: (id: string) =>
      ["learning", "exercises", id, "assessment"] as const,
    courseExercises: (courseId: string) =>
      ["learning", "courses", courseId, "exercises"] as const,
  },
  profiles: {
    all: () => ["profiles"] as const,
    execution: () => ["profiles", "execution"] as const,
    executionPage: (query: ExecutionProfileQuery) =>
      ["profiles", "execution", "page", query] as const,
    executionProfile: (id: string) =>
      ["profiles", "execution", "detail", id] as const,
    assessment: () => ["profiles", "assessment"] as const,
    assessmentPage: (query: AssessmentProfileQuery) =>
      ["profiles", "assessment", "page", query] as const,
    assessmentProfile: (id: string) =>
      ["profiles", "assessment", "detail", id] as const,
    testCases: (profileId: string) =>
      ["profiles", "assessment", profileId, "test-cases"] as const,
    assessmentVersions: (id: string, limit: number) =>
      ["profiles", "assessment", id, "versions", limit] as const,
  },
  dashboard: {
    all: () => ["dashboard"] as const,
    recentCourses: () => ["dashboard", "recent-courses"] as const,
    recommendations: () => ["dashboard", "recommendations"] as const,
  },
  files: {
    all: () => ["files"] as const,
    signedUrl: (id: string) => ["files", id, "signed-url"] as const,
  },
  progress: {
    all: () => ["progress"] as const,
    enrollments: () => ["progress", "enrollments"] as const,
    path: (id: string) => ["progress", "paths", id] as const,
    course: (id: string) => ["progress", "courses", id] as const,
    lessons: (scope: IProgressScope) => ["progress", "lessons", scope] as const,
    exercises: (scope: IProgressScope) =>
      ["progress", "exercises", scope] as const,
  },
  contests: {
    all: () => ["contests"] as const,
    lists: () => ["contests", "list"] as const,
    list: (query: ContestQuery) => ["contests", "list", query] as const,
    detail: (id: string) => ["contests", id] as const,
    managed: (query: ManagedContestQuery) =>
      ["contests", "manage", "list", query] as const,
    managedDetail: (id: string) => ["contests", "manage", id] as const,
    participants: (id: string, query: ContestParticipantQuery) =>
      ["contests", "manage", id, "participants", query] as const,
    events: (id: string, page: number) =>
      ["contests", "manage", id, "events", page] as const,
    registration: (id: string) => ["contests", id, "registration"] as const,
    exercise: (id: string, contestExerciseId: string) =>
      ["contests", id, "exercises", contestExerciseId] as const,
    submissions: (id: string, query: ContestSubmissionQuery) =>
      ["contests", id, "submissions", query] as const,
    leaderboard: (id: string, query: Pick<ListQuery, "page" | "limit">) =>
      ["contests", id, "leaderboard", query] as const,
  },
  submissions: {
    all: () => ["submissions"] as const,
    lists: () => ["submissions", "list"] as const,
    list: (query: SubmissionQuery) => ["submissions", "list", query] as const,
    detail: (id: string) => ["submissions", "detail", id] as const,
    results: (id: string) => ["submissions", "results", id] as const,
  },
};
