type UserRole = "ADMIN" | "USER";

/** A SixCode platform account, as the backend resolves it from the bearer token. */
interface IUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatarSeed: string;
  avatarUrl: string | null;
  permissions: string[];
}

interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrevious: boolean;
}

/** Query string every paginated list endpoint accepts; `limit` is capped at 100. */
interface ListQuery {
  page?: number;
  limit?: number;
  orderBy?: string;
  orderType?: "asc" | "desc";
  search?: string;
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

interface IAuthSession {
  token: string;
  user: IUser;
}

/** Returned instead of a session when the account's email is not verified yet. */
interface IPendingVerification {
  needsVerification: true;
  email: string;
}

type LoginResult = IAuthSession | IPendingVerification;

interface LoginPayload {
  email: string;
  password: string;
}

/* Learning content, as the backend serialises its TypeORM models: UUID ids, ISO
 * timestamps, and a `position` ordering each child among its siblings. Fields the
 * backend sends but learners must never rely on (assessment configuration) are
 * deliberately left out. */

type Difficulty = "beginner" | "intermediate" | "advanced";
type PublicationStatus = "draft" | "published" | "archived";
type LessonContentType = "markdown" | "video" | "interactive";
type ExerciseType = "coding" | "project" | "debugging";
type ExerciseVisibility = "public" | "contest_only";
type RuntimeType = "container" | "browser";
type ExecutionMode = "batch" | "interactive";

interface IEntity {
  id: string;
  createdAt: string;
  updatedAt: string;
}

interface ILearningPath extends IEntity {
  title: string;
  description: string | null;
  difficulty: Difficulty;
  status: PublicationStatus;
}

interface ICourse extends IEntity {
  learningPathId: string;
  title: string;
  description: string | null;
  position: number;
  status: PublicationStatus;
}

interface IModule extends IEntity {
  courseId: string;
  title: string;
  description: string | null;
  position: number;
}

/** `GET /learning-paths/:id` — the path with every course in order, whatever its status. */
interface ILearningPathDetail extends ILearningPath {
  courses: ICourse[];
}

/** `POST /learning-paths`; `PATCH` takes any part of it. */
interface LearningPathBody {
  title: string;
  description?: string;
  difficulty: Difficulty;
  status?: PublicationStatus;
}

/** `POST /courses`; `PATCH` takes any part of it. */
interface CourseBody {
  learningPathId: string;
  title: string;
  description?: string;
  position?: number;
  status?: PublicationStatus;
}

/** `POST /modules`; modules carry no status of their own. */
interface ModuleBody {
  courseId: string;
  title: string;
  description?: string;
  position?: number;
}

/** `POST /lessons`; `payload` must match `contentType` (null for Markdown). */
interface LessonBody {
  moduleId: string;
  title: string;
  content?: string;
  contentType?: LessonContentType;
  payload?: IVideoPayload | InteractivePayload | null;
  position?: number;
  /** Minutes; null clears it. */
  estimatedDuration?: number | null;
}

interface LearningPathQuery extends ListQuery {
  status?: PublicationStatus;
  difficulty?: Difficulty;
}

interface CourseQuery extends ListQuery {
  learningPathId?: string;
  status?: PublicationStatus;
}

type ExerciseProgressFilter = "passed" | "attempted" | "not_started";

interface ExerciseQuery extends ListQuery {
  learningPathId?: string;
  courseId?: string;
  moduleId?: string;
  lessonId?: string;
  difficulty?: Difficulty;
  exerciseType?: ExerciseType;
  /** Authors only: learners are always limited to published, public exercises. */
  status?: PublicationStatus;
  visibility?: ExerciseVisibility;
  /** Language names, any of which matches; case is ignored. */
  language?: string[];
  /** The signed-in learner's own progress. */
  progress?: ExerciseProgressFilter;
  /** Path, course, module, then exercise order. An `orderBy` overrides it. */
  sort?: "curriculum";
}

/** `GET /courses/:id` — the course with its modules in order. */
interface ICourseDetail extends ICourse {
  modules: IModule[];
}

/** A lesson as `GET /lessons` lists it: everything but the content. */
interface ILessonSummary extends IEntity {
  moduleId: string;
  title: string;
  contentType: LessonContentType;
  position: number;
  /** Minutes. */
  estimatedDuration: number | null;
}

type VideoProvider = "youtube" | "vimeo";
type EmbedProvider = "codepen" | "stackblitz" | "codesandbox";

type VideoSource =
  | { kind: "external"; provider: VideoProvider; url: string }
  /** An uploaded file, played through a signed link. */
  | { kind: "file"; fileId: string };

interface IVideoPayload {
  source: VideoSource;
  durationSeconds?: number;
  posterFileId?: string;
  /** `language` is a BCP 47 tag; each file is WebVTT. */
  captions?: { language: string; fileId: string }[];
}

type InteractivePayload =
  /** An exercise of the same module, solved in the IDE. */
  | { kind: "exercise"; exerciseId: string }
  | { kind: "embed"; provider: EmbedProvider; url: string; height?: number };

interface ILesson extends ILessonSummary {
  /** Markdown: the body, or the notes beside a video or interactive lesson. */
  content: string | null;
  /** Only on `GET /lessons/:id`; null for Markdown lessons. */
  payload: IVideoPayload | InteractivePayload | null;
}

/** A link that serves one file without an Authorization header, until it expires. */
interface ISignedFileUrl {
  url: string;
  expiresAt: string;
}

interface IExerciseSample {
  input: string;
  output: string;
  explanation?: string;
}

interface IExercise extends IEntity {
  moduleId: string;
  lessonId: string | null;
  title: string;
  description: string | null;
  instructions: string | null;
  inputDescription: string | null;
  outputDescription: string | null;
  samples: IExerciseSample[];
  difficulty: Difficulty;
  exerciseType: ExerciseType;
  maxScore: number;
  /** Milliseconds. */
  timeLimit: number | null;
  /** Megabytes. */
  memoryLimit: number | null;
  position: number;
  status: PublicationStatus;
  visibility: ExerciseVisibility;
}

/** The learner-visible slice of an execution profile, as exercise detail embeds it. */
interface IExecutionProfileSummary {
  id: string;
  name: string;
  runtimeType: RuntimeType;
  language: string;
  languageVersion: string | null;
  executionMode: ExecutionMode;
  entryPoint: string | null;
}

/** One language an exercise can be solved in. */
interface IExerciseLanguage extends IEntity {
  exerciseId: string;
  executionProfileId: string;
  isDefault: boolean;
  position: number;
  executionProfile: IExecutionProfileSummary;
}

interface IExerciseFile extends IEntity {
  exerciseId: string;
  /** `null` for files shared by every language of the exercise. */
  exerciseLanguageId: string | null;
  /** Unique within its language (or among shared files). */
  filePath: string;
  /** Starter code. */
  content: string;
  /** Monaco language id; falls back to the language's profile when `null`. */
  language: string | null;
  isEntryPoint: boolean;
  isReadOnly: boolean;
  isRequired: boolean;
}

/** A language as `GET /exercises` lists it on each exercise. */
interface IExerciseLanguageSummary {
  id: string;
  executionProfileId: string;
  isDefault: boolean;
  language: string;
  languageVersion: string | null;
}

/** The learner's own attempts, as `GET /exercises` embeds them. */
type IExerciseProgressSummary = Pick<
  IExerciseProgress,
  "status" | "attempts" | "bestScore"
>;

/** `GET /exercises` — an exercise with its languages, the learner's progress and where it sits. */
interface IExerciseListItem extends IExercise {
  languages: IExerciseLanguageSummary[];
  progress: IExerciseProgressSummary | null;
  module: Pick<IModule, "id" | "title" | "position" | "courseId"> & {
    course: Pick<ICourse, "id" | "title" | "position" | "learningPathId"> & {
      learningPath: Pick<ILearningPath, "id" | "title">;
    };
  };
}

/** `GET /exercises/languages` — a language and how many visible exercises use it. */
interface IExerciseLanguageCount {
  language: string;
  exerciseCount: number;
}

/** `GET /exercises/:id` — the exercise with its languages and starter files. */
interface IExerciseDetail extends IExercise {
  languages: IExerciseLanguage[];
  files: IExerciseFile[];
}

/** `GET /exercises/:id` as an author reads it: the detail with its grading link. */
interface IManagedExercise extends IExerciseDetail {
  assessmentProfileId: string | null;
}

/** `POST /exercises`; `PATCH` takes any part of it. */
interface ExerciseBody {
  moduleId: string;
  lessonId?: string | null;
  title: string;
  description?: string;
  instructions?: string;
  inputDescription?: string | null;
  outputDescription?: string | null;
  samples?: IExerciseSample[];
  difficulty: Difficulty;
  exerciseType?: ExerciseType;
  assessmentProfileId?: string | null;
  /** Replaces the stored overrides whole; `{}` clears them. */
  assessmentOverrides?: AssessmentOverrides;
  maxScore?: number;
  /** Milliseconds; null falls back to the language's profile. */
  timeLimit?: number | null;
  /** Megabytes; null falls back to the language's profile. */
  memoryLimit?: number | null;
  position?: number;
  status?: PublicationStatus;
  visibility?: ExerciseVisibility;
}

/** `POST /exercises/:id/languages`; `PATCH` changes only the default and position. */
interface ExerciseLanguageBody {
  executionProfileId: string;
  isDefault?: boolean;
  position?: number;
}

/** `POST /exercises/:id/files`; `PATCH` takes any part of it. */
interface ExerciseFileBody {
  /** `null` shares the file with every language. */
  exerciseLanguageId?: string | null;
  filePath: string;
  content?: string;
  language?: string;
  isEntryPoint?: boolean;
  isReadOnly?: boolean;
  isRequired?: boolean;
}

type ExecutionProvider = "judge0" | "browser";

/**
 * `GET /execution-profiles` as an author chooses from it. The response also carries
 * commands and the runtime environment, which are never typed or shown.
 */
interface IExecutionProfileOption extends IExecutionProfileSummary {
  provider: ExecutionProvider;
  /** Milliseconds. */
  timeLimit: number;
  /** Megabytes. */
  memoryLimit: number;
}

/**
 * `GET /execution-profiles/:id` as the management screens read it. Commands, the
 * environment, sandbox rules and provider configuration are left out: they stay on
 * the server and are never shown or edited here.
 */
interface IExecutionProfile extends IExecutionProfileOption, IEntity {
  /** The provider's id for the language, such as a Judge0 language id. */
  providerLanguageKey: string | null;
  /** Milliseconds of wall-clock time, at least the time limit. */
  timeout: number;
  /** Millicores. */
  cpuLimit: number;
  /** Bytes. */
  maxOutputSize: number;
  /** Bytes. */
  maxSourceSize: number;
  /** Shown only: enabling network access is not offered here. */
  networkAccess: "disabled" | "enabled";
  maxRetries: number;
}

/** What the management screens write to an execution profile; nothing else is sent. */
type ExecutionProfileBody = Pick<
  IExecutionProfile,
  | "name"
  | "runtimeType"
  | "provider"
  | "language"
  | "languageVersion"
  | "providerLanguageKey"
  | "executionMode"
  | "entryPoint"
  | "timeLimit"
  | "timeout"
  | "memoryLimit"
  | "cpuLimit"
  | "maxOutputSize"
  | "maxSourceSize"
  | "maxRetries"
>;

interface ExecutionProfileQuery extends ListQuery {
  runtimeType?: RuntimeType;
}

type AssessmentType =
  "output_match" | "function" | "test_suite" | "static_analysis" | "custom";

/** `GET /assessment-profiles` as an author chooses from it. */
interface IAssessmentProfileOption {
  id: string;
  name: string;
  assessmentType: AssessmentType;
  gradingStrategy: GradingStrategy;
  feedbackVisibility: FeedbackVisibility;
  passingPercentage: number;
}

type ComparisonMode =
  "exact" | "trimmed" | "whitespace_insensitive" | "structural";

type RoundingMode = "half_up" | "down" | "up";

/** How a test's output is compared with the expected result. */
interface IComparisonConfig {
  mode: ComparisonMode;
  caseSensitive: boolean;
  /** Only with the structural mode. */
  numericTolerance?: number;
}

/**
 * `GET /assessment-profiles/:id` as the management screens read it. Its timeout and
 * free-form configuration are accepted by the backend but never read when grading,
 * so they are left out; test cases are managed separately.
 */
interface IAssessmentProfile extends IAssessmentProfileOption, IEntity {
  weightedTestCases: boolean;
  /** Decimal places a score keeps, 0 to 2. */
  scorePrecision: number;
  roundingMode: RoundingMode;
  stopOnFirstFailure: boolean;
  requiresManualReview: boolean;
  comparison: IComparisonConfig;
  /** Enabled test cases the profile may hold, 1 to 1000. */
  maxTestCases: number;
}

/** What the management screens write to an assessment profile. */
type AssessmentProfileBody = Pick<
  IAssessmentProfile,
  | "name"
  | "assessmentType"
  | "gradingStrategy"
  | "passingPercentage"
  | "weightedTestCases"
  | "scorePrecision"
  | "roundingMode"
  | "stopOnFirstFailure"
  | "feedbackVisibility"
  | "requiresManualReview"
  | "comparison"
  | "maxTestCases"
>;

interface AssessmentProfileQuery extends ListQuery {
  assessmentType?: AssessmentType;
  gradingStrategy?: GradingStrategy;
}

/** An exercise's changes to its profile's rules; an absent key keeps the profile's. */
interface AssessmentOverrides {
  gradingStrategy?: GradingStrategy;
  passingPercentage?: number;
  stopOnFirstFailure?: boolean;
  feedbackVisibility?: FeedbackVisibility;
  requiresManualReview?: boolean;
  comparison?: IComparisonConfig;
}

/** The rules an exercise is graded by: its profile's with its overrides applied. */
type AssessmentSettings = Omit<
  AssessmentProfileBody,
  "name" | "maxTestCases"
> & {
  maxScore: number;
};

/** `GET /exercises/:id/assessment` (academy). */
interface IExerciseAssessment {
  assessmentProfile: { id: string; name: string } | null;
  overrides: AssessmentOverrides;
  settings: AssessmentSettings | null;
}

type TestType = "unit" | "integration" | "output" | "static";

/**
 * A test case as only the management screens read it, hidden ones included. It is
 * fetched apart from its profile and never cached under learner keys; its
 * free-form configuration, unused when grading, is dropped.
 */
interface IManagedTestCase extends IEntity {
  assessmentProfileId: string;
  title: string;
  description: string | null;
  testType: TestType;
  /** Standard input, for output tests. */
  input: string | null;
  expectedOutput: string | null;
  /** The call a function test makes. */
  invocation: { functionName: string; arguments: unknown[] } | null;
  expectedResult: { value: unknown } | null;
  /** `null` compares as the profile does. */
  comparison: IComparisonConfig | null;
  /** Learners never see a hidden test's input, call or expected result. */
  isHidden: boolean;
  isEnabled: boolean;
  weight: number;
  position: number;
  /** Milliseconds; `null` uses the exercise's or language's limit. */
  timeLimit: number | null;
  /** Megabytes; `null` uses the exercise's or language's limit. */
  memoryLimit: number | null;
}

/** What the management screens write to a test case. */
type TestCaseBody = Omit<
  IManagedTestCase,
  keyof IEntity | "assessmentProfileId" | "position"
> & { position?: number };

/** `GET /assessment-profiles/:id/versions`: each snapshot the backend grades against. */
interface IAssessmentProfileVersion {
  id: string;
  version: number;
  checksum: string;
  createdAt: string;
}

/* Learner progress. Counts and percentages are computed by the backend; the
 * frontend only displays them. */

type EnrollmentStatus = "active" | "completed" | "dropped";
type LessonProgressStatus = "in_progress" | "completed";
type ExerciseProgressStatus = "attempted" | "passed";

interface IProgressSummary {
  totalLessons: number;
  completedLessons: number;
  totalExercises: number;
  passedExercises: number;
  /** Whole percent of lessons and exercises done. */
  percentage: number;
}

interface IEnrollment extends IEntity {
  learnerReference: string;
  learningPathId: string;
  status: EnrollmentStatus;
  enrolledAt: string;
  lastActivityAt: string | null;
  completedAt: string | null;
}

interface IEnrollmentWithPath extends IEnrollment {
  learningPath: ILearningPath;
}

interface ILearningPathProgress extends IProgressSummary {
  learningPathId: string;
  enrollment: IEnrollment | null;
  courses: (IProgressSummary & { courseId: string; title: string })[];
}

interface ICourseProgress extends IProgressSummary {
  courseId: string;
  modules: (IProgressSummary & { moduleId: string; title: string })[];
}

interface ILessonProgress extends IEntity {
  learnerReference: string;
  lessonId: string;
  status: LessonProgressStatus;
  startedAt: string;
  completedAt: string | null;
  lastAccessedAt: string;
}

interface IExerciseProgress extends IEntity {
  learnerReference: string;
  exerciseId: string;
  status: ExerciseProgressStatus;
  attempts: number;
  bestScore: number | null;
  bestSubmissionId: string | null;
  lastAttemptedAt: string | null;
  passedAt: string | null;
}

type SubmissionStatus =
  | "pending"
  | "queued"
  | "running"
  | "executed"
  | "assessing"
  | "awaiting_review"
  | "accepted"
  | "rejected"
  | "failed"
  | "cancelled";

type SubmissionContext = "practice" | "contest";

/** One attempt as `GET /submissions` lists it to the learner who made it. */
interface ISubmissionSummary extends IEntity {
  exerciseId: string;
  context: SubmissionContext;
  attemptNumber: number;
  status: SubmissionStatus;
  /** `null` until the attempt is assessed. */
  score: number | null;
  maxScore: number | null;
  passed: boolean | null;
  submittedAt: string;
  completedAt: string | null;
  executionProfile: Pick<
    IExecutionProfileSummary,
    "id" | "language" | "languageVersion"
  > | null;
  exercise: { id: string; title: string };
}

/** A file of a submission, as the learner's workspace held it when they submitted. */
interface ISourceFile {
  path: string;
  content: string;
}

/** `POST /submissions`: the files to assess, in the given language or the default one. */
interface CreateSubmissionBody {
  exerciseId: string;
  exerciseLanguageId?: string;
  sourceSnapshot: ISourceFile[];
}

type ExecutionJobStatus =
  "queued" | "running" | "succeeded" | "failed" | "timed_out" | "cancelled";

type AssessmentStatus = "pending" | "completed" | "awaiting_review" | "error";

type AssessmentFailureReason =
  | "invalid_submission"
  | "compilation_error"
  | "assessment_timeout"
  | "infrastructure_error";

type GradingStrategy = "binary" | "partial" | "manual";

/** How much of each test the exercise's author lets learners see. */
type FeedbackVisibility = "score_only" | "summary" | "detailed";

type TestCaseResultStatus = "passed" | "failed" | "error" | "skipped";

type TestFailureReason =
  | "wrong_answer"
  | "compilation_error"
  | "runtime_error"
  | "time_limit_exceeded"
  | "memory_limit_exceeded"
  | "output_limit_exceeded"
  | "infrastructure_error";

/**
 * One test's outcome. Hidden tests come with no title, input or expected value;
 * `input` through `execution` appear only under `detailed` visibility.
 */
interface ITestFeedback {
  position: number;
  title: string | null;
  isHidden: boolean;
  status: TestCaseResultStatus;
  failureReason: TestFailureReason | null;
  /** `null` until marks may be shown, e.g. while awaiting review. */
  marksAwarded: number | null;
  maxMarks: number;
  message: string | null;
  input?: string | null;
  /** Set for a test that calls a function rather than running the program. */
  invocation?: { functionName: string; arguments: unknown[] } | null;
  /** The expected output, or `{ value }` for a function test. */
  expected?: unknown;
  actual?: unknown;
  stderr?: string | null;
  execution?: {
    timeMs: number | null;
    memoryKb: number | null;
    exitCode: number | null;
  } | null;
}

/** An assessment of a submission as the learner may see it; marks stay `null` until released. */
interface IAssessmentFeedback {
  status: AssessmentStatus;
  visibility: FeedbackVisibility;
  gradingStrategy: GradingStrategy;
  score: number | null;
  maxScore: number;
  percentage: number | null;
  passed: boolean | null;
  failureReason: AssessmentFailureReason | null;
  /** The backend's explanation of the status, e.g. a platform problem that doesn't count. */
  message: string | null;
  feedback: string | null;
  evaluatedAt: string | null;
  /** From `summary` visibility up. */
  tests?: {
    total: number;
    passed: number;
    failed: number;
    skipped: number;
    errored: number;
  };
  compileOutput?: string | null;
  testCases?: ITestFeedback[];
}

/** `GET /submissions/:id`: one attempt with its files, server execution and current assessment. */
interface ISubmissionDetail extends Omit<ISubmissionSummary, "exercise"> {
  sourceSnapshot: ISourceFile[];
  feedback: string | null;
  /** The latest server execution job; `null` before one is queued. */
  execution: {
    status: ExecutionJobStatus;
    startedAt: string | null;
    completedAt: string | null;
  } | null;
  contest: {
    contestId: string;
    contestExerciseId: string;
    attemptNumber: number;
    isLate: boolean;
    status: string;
  } | null;
  assessment: IAssessmentFeedback | null;
}

/** One assessment of a submission in `GET /submissions/:id/results`; re-assessments add rows. */
interface IAssessmentResultSummary {
  id: string;
  /** The assessment the submission's marks come from. */
  current: boolean;
  executionAttempt: number | null;
  status: AssessmentStatus;
  score: number | null;
  maxScore: number;
  percentage: number | null;
  passed: boolean | null;
  failureReason: AssessmentFailureReason | null;
  message: string | null;
  feedback: string | null;
  evaluatedAt: string | null;
  createdAt: string;
}

/** The learner's own submissions, newest first. */
interface SubmissionQuery extends ListQuery {
  exerciseId?: string;
  status?: SubmissionStatus;
  context?: SubmissionContext;
  passed?: boolean;
}

/** Narrows `GET /progress/lessons` and `GET /progress/exercises` to part of the catalog. */
interface IProgressScope {
  courseId?: string;
  moduleId?: string;
}

/* Proposed contracts for dashboard data the backend does not serve yet. Until it
 * does, `features/dashboard.api.ts` returns sample rows of these shapes; agree
 * them with the backend (or change them here) when the endpoints are built. */

/** A course the learner opened recently, newest first. */
interface IRecentCourse {
  course: Pick<ICourse, "id" | "title">;
  learningPath: Pick<ILearningPath, "id" | "title">;
  lastAccessedAt: string;
  progress: IProgressSummary;
}

type RecommendationKind = "lesson" | "exercise" | "course";

/** A next step the backend suggests to the learner. */
interface IRecommendation {
  kind: RecommendationKind;
  id: string;
  title: string;
  /** Why it is suggested, shown to the learner. */
  reason: string;
  /** Where it sits, e.g. its course title. */
  context: string;
}

/** Drafts never reach learners; `published` means registration is open, `scheduled` that it has closed before the start. */
type ContestStatus =
  | "draft"
  | "published"
  | "scheduled"
  | "active"
  | "ended"
  | "finalized"
  | "cancelled";

type ContestVisibility = "public" | "private";

type LeaderboardVisibility = "live" | "after_end" | "hidden";

type LateSubmissionPolicy = "accept_unscored" | "reject";

type ContestParticipantStatus =
  "registered" | "active" | "withdrawn" | "disqualified";

/** `GET /contests`: a contest as listed. Its invite code is never sent to learners. */
interface IContest extends IEntity {
  title: string;
  description: string | null;
  instructions: string | null;
  startAt: string;
  endAt: string;
  registrationStartAt: string | null;
  /** Registration closes at `endAt` when this is null. */
  registrationEndAt: string | null;
  /** Each participant's own time limit, from the start or their registration if later; null means the whole window. */
  durationMinutes: number | null;
  status: ContestStatus;
  visibility: ContestVisibility;
  maxParticipants: number | null;
  submissionLimit: number | null;
  lateSubmissionPolicy: LateSubmissionPolicy;
  leaderboardVisibility: LeaderboardVisibility;
  /** Only learners enrolled in this path may register. */
  learningPathId: string | null;
}

interface ContestQuery extends ListQuery {
  status?: ContestStatus;
}

/** `GET /contests/:id/registration`: the learner's place in a contest. */
interface IContestRegistration {
  id: string;
  status: ContestParticipantStatus;
  registeredAt: string;
  startedAt: string;
  /** When this learner's own time runs out. */
  deadlineAt: string;
  disqualificationReason: string | null;
  serverTime: string;
}

/** An exercise as a contest sets it; scoring configuration stays on the server. */
interface IContestExercise {
  id: string;
  exerciseId: string;
  /** The points the exercise is worth in the contest. */
  maximumScore: number;
  /** Multiplies the exercise's points in the total. */
  scoringWeight: number;
  position: number;
  exercise: Pick<
    IExercise,
    "id" | "title" | "description" | "difficulty" | "timeLimit" | "memoryLimit"
  >;
}

/**
 * `GET /contests/:id/exercises/:contestExerciseId`: a contest exercise with its
 * languages and starter files, for participants once the contest has started.
 */
interface IContestExerciseDetail {
  id: string;
  position: number;
  maximumScore: number;
  exercise: IExerciseDetail;
}

type ContestScoringStrategy = "best_submission";

/** An exercise as the management screens read it in a contest. */
interface IManagedContestExercise extends Omit<IContestExercise, "exercise"> {
  createdAt: string;
  exercise: Pick<
    IManagedExercise,
    "id" | "title" | "status" | "visibility" | "assessmentProfileId"
  >;
}

/**
 * `GET /contests/:id` as an academy user reads it, whatever its status. Its
 * scoring and ranking configuration objects are never read by the backend, so
 * they are left out.
 */
interface IManagedContest extends IContest {
  /** Set for private contests; learners join with it. */
  inviteCode: string | null;
  scoringStrategy: ContestScoringStrategy;
  exercises: IManagedContestExercise[];
}

/** What the management screens write to a contest; `PATCH` takes any part of it. */
type ContestBody = Pick<
  IManagedContest,
  | "title"
  | "startAt"
  | "endAt"
  | "registrationStartAt"
  | "registrationEndAt"
  | "durationMinutes"
  | "visibility"
  | "maxParticipants"
  | "submissionLimit"
  | "lateSubmissionPolicy"
  | "leaderboardVisibility"
  | "scoringStrategy"
  | "learningPathId"
> & { description?: string; instructions?: string };

/** `POST /contests/:id/exercises`; `PATCH` takes any part but the exercise. */
interface ContestExerciseBody {
  exerciseId: string;
  maximumScore?: number;
  scoringWeight?: number;
  position?: number;
}

/**
 * `GET /contests/:id/participants` (academy): a participant as the organisers see
 * them. The learner's platform reference is left out; they are named by their
 * display name.
 */
interface IContestParticipant {
  id: string;
  displayName: string | null;
  status: ContestParticipantStatus;
  registeredAt: string;
  startedAt: string;
  deadlineAt: string;
  /** Set by the backend once results are final. */
  finalScore: number | null;
  finalRank: number | null;
  disqualifiedAt: string | null;
  disqualificationReason: string | null;
}

interface ContestParticipantQuery extends Pick<ListQuery, "page" | "limit"> {
  status?: ContestParticipantStatus;
}

type ContestEventType =
  | "contest_published"
  | "contest_unpublished"
  | "contest_cancelled"
  | "status_changed"
  | "participant_registered"
  | "participant_withdrawn"
  | "participant_disqualified"
  | "participant_reinstated"
  | "submission_received"
  | "score_updated"
  | "results_finalized";

/** `GET /contests/:id/events` (academy): one entry of a contest's history, newest first. */
interface IContestEvent {
  id: string;
  createdAt: string;
  eventType: ContestEventType;
  eventData: Record<string, unknown>;
}

interface ManagedContestQuery extends ContestQuery {
  visibility?: ContestVisibility;
}

/** `GET /contests/:id`: `exercises` is sent only once the contest has started. */
interface IContestDetail extends IContest {
  exercises?: IContestExercise[];
}

/** `scored` counts toward the contest; `unscored` was late; `rejected` failed or was cancelled. */
type ContestSubmissionStatus = "pending" | "scored" | "unscored" | "rejected";

/** One of the learner's contest submissions; the attempt itself is a submission. */
interface IContestSubmission extends IEntity {
  contestId: string;
  contestExerciseId: string;
  submissionId: string;
  attemptNumber: number;
  submittedAt: string;
  isLate: boolean;
  status: ContestSubmissionStatus;
  /** Contest points this attempt earned, once scored. */
  score: number | null;
  scoredAt: string | null;
  contestExercise?: Pick<IContestExercise, "id" | "maximumScore"> & {
    exercise: { id: string; title: string };
  };
  submission?: Pick<
    ISubmissionSummary,
    "id" | "status" | "score" | "maxScore" | "passed"
  >;
}

interface ContestSubmissionQuery extends ListQuery {
  contestExerciseId?: string;
}

/** `POST /contests/:id/submissions`: the files, for one contest exercise. */
interface CreateContestSubmissionBody {
  contestExerciseId: string;
  exerciseLanguageId?: string;
  sourceSnapshot: ISourceFile[];
}

/** A participant's standing, as the backend ranks it. */
interface IContestStanding {
  rank: number | null;
  participantId: string;
  name: string | null;
  avatarSeed: string | null;
  avatarUrl: string | null;
  totalScore: number;
  lastImprovedAt: string | null;
  exercisesCompleted: number;
  totalSubmissions: number;
  disqualified?: boolean;
  /** Best points per contest exercise, and the submissions counted toward it. */
  exercises: {
    contestExerciseId: string;
    score: number;
    attempts: number;
    achievedAt: string | null;
  }[];
}

type LeaderboardScope = "staff" | "full" | "own";

/** `GET /contests/:id/leaderboard`: `standings` is null when only the learner's own is shown. */
interface IContestLeaderboard {
  contestId: string;
  scope: LeaderboardScope;
  standings: { items: IContestStanding[]; meta: PaginationMeta } | null;
  me: IContestStanding | null;
  serverTime: string;
}
