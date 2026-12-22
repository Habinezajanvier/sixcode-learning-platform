import { courses, paths } from "./seed/catalog";
import * as javascript from "./seed/javascript";
import * as python from "./seed/python";
import * as sql from "./seed/sql";
import * as typescript from "./seed/typescript";

const SEEDS = [javascript, typescript, python, sql];

const byPosition = <T extends { position: number }>(rows: T[]) =>
  [...rows].sort((a, b) => a.position - b.position);

/**
 * In-memory stand-in for the backend database: one array per table, rows linked by
 * foreign keys exactly as the server schema will be. Delete with the mock layer.
 */
export const db = {
  paths: byPosition(paths),
  courses: byPosition(courses),
  modules: byPosition(SEEDS.flatMap((seed) => seed.modules)),
  lessons: byPosition(SEEDS.flatMap((seed) => seed.lessons)),
  exercises: byPosition(SEEDS.flatMap((seed) => seed.exercises)),
};

const PROGRESS_KEY = "mock:lesson-progress";

/** The learner's completed lessons, kept in localStorage until the backend owns progress. */
export function readProgress(): ILessonProgress[] {
  const stored = localStorage.getItem(PROGRESS_KEY);
  return stored ? (JSON.parse(stored) as ILessonProgress[]) : [];
}

/** Records a completed lesson; completing it twice keeps the first timestamp. */
export function writeLessonProgress(lessonId: number): ILessonProgress {
  const progress = readProgress();
  const existing = progress.find((row) => row.lessonId === lessonId);
  if (existing) return existing;

  const row = { lessonId, completedAt: new Date().toISOString() };
  localStorage.setItem(PROGRESS_KEY, JSON.stringify([...progress, row]));
  return row;
}

const LATENCY_MS = 250;

/**
 * Resolves like an api call — wrapped in `ServerResponse` after a short delay — so
 * loading states render as they will against the real backend.
 */
export async function mockResponse<T>(
  resolve: () => T,
): Promise<ServerResponse<T>> {
  await new Promise((res) => setTimeout(res, LATENCY_MS));
  return { success: true, data: resolve() };
}

/** Rejects with the `AppError` the backend returns for a missing row. */
export function notFound(entity: string): never {
  throw {
    code: "NOT_FOUND",
    message: `${entity} not found`,
    statusCode: 404,
  } satisfies AppError;
}
