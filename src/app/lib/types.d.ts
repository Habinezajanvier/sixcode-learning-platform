type UserRole = "student" | "mentor" | "admin";

interface IUser {
  id: number;
  firstName: string;
  lastName: string;
  /** Composed client-side from the name parts — list payloads omit it. */
  fullName?: string;
  email: string;
  role: UserRole;
  avatarUrl?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

interface IPaginationFilters {
  page: number;
  limit: number;
}

interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

interface ServerResponse<T> {
  success: boolean;
  data: T;
}

interface PaginatedResult<T> {
  success: boolean;
  data: T[];
  meta: PaginationMeta;
}

interface ErrorDetail {
  field?: string;
  message: string;
}

interface BackendError {
  error: {
    code: string;
    message: string;
    statusCode: number;
    details?: ErrorDetail[];
  };
}

interface AppError {
  code: string;
  message: string;
  statusCode: number;
  details?: ErrorDetail[];
}

interface IAuthUser {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  role: UserRole;
  avatarUrl?: string | null;
}

interface IAuthSession {
  message?: string;
  access_token: string;
  refresh_token: string;
  user: IAuthUser;
}

interface LoginPayload {
  email: string;
  password: string;
}

interface RefreshPayload {
  refreshToken: string;
}

interface RefreshResult {
  access_token: string;
  refresh_token: string;
  user?: IAuthUser;
}

type RefreshResponse = ServerResponse<RefreshResult>;

/* Learning content. Entities mirror the backend tables: each child row holds its
 * parent's id and a `position` that orders it among its siblings. */

type Difficulty = "beginner" | "intermediate" | "advanced";

type CodeLanguage = "javascript" | "typescript" | "python" | "sql";

interface ILearningPath {
  id: number;
  slug: string;
  title: string;
  summary: string;
  difficulty: Difficulty;
  estimatedHours: number;
  tags: string[];
  position: number;
}

interface ICourse {
  id: number;
  pathId: number;
  slug: string;
  title: string;
  summary: string;
  difficulty: Difficulty;
  estimatedHours: number;
  position: number;
}

interface IModule {
  id: number;
  courseId: number;
  title: string;
  summary: string;
  position: number;
}

type LessonBlock =
  | { type: "heading"; text: string }
  | { type: "paragraph"; text: string }
  | { type: "code"; language: CodeLanguage; code: string }
  | {
      type: "callout";
      variant: "info" | "success" | "warning";
      title?: string;
      text: string;
    };

interface ILesson {
  id: number;
  moduleId: number;
  /** Unique within its course. */
  slug: string;
  title: string;
  durationMinutes: number;
  content: LessonBlock[];
  position: number;
}

interface IExerciseFile {
  /** File name shown on the tab; unique within the exercise. */
  name: string;
  language: CodeLanguage;
  starterCode: string;
  readOnly?: boolean;
}

interface IExercise {
  id: number;
  lessonId: number;
  title: string;
  prompt: string;
  instructions: string[];
  hints: string[];
  difficulty: Difficulty;
  language: CodeLanguage;
  /** Name of the file the runner executes. */
  entryFile: string;
  files: IExerciseFile[];
  position: number;
}

/** A per-learner row: which lessons the signed-in learner has finished. */
interface ILessonProgress {
  lessonId: number;
  completedAt: string;
}

type EntityRef = { slug: string; title: string };

interface ILearningPathSummary extends ILearningPath {
  courseCount: number;
  lessonCount: number;
  completedLessonCount: number;
}

interface ICourseSummary extends ICourse {
  moduleCount: number;
  lessonCount: number;
  exerciseCount: number;
  completedLessonCount: number;
}

interface ILearningPathDetail extends ILearningPathSummary {
  courses: ICourseSummary[];
}

interface ILessonSummary extends Omit<ILesson, "content"> {
  exerciseCount: number;
  completed: boolean;
}

interface IModuleDetail extends IModule {
  lessons: ILessonSummary[];
}

interface ICourseDetail extends ICourseSummary {
  path: EntityRef;
  modules: IModuleDetail[];
}

type IExerciseSummary = Pick<
  IExercise,
  "id" | "title" | "prompt" | "difficulty" | "language"
>;

interface ILessonDetail extends ILesson {
  completed: boolean;
  course: EntityRef;
  module: Pick<IModule, "id" | "title">;
  exercises: IExerciseSummary[];
  previous: EntityRef | null;
  next: EntityRef | null;
}

interface IExerciseDetail extends IExercise {
  course: EntityRef;
  lesson: EntityRef;
}
