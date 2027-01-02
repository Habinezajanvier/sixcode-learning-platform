import { useSearchParams } from "react-router";
import { isUuid } from "@/app/lib/ids";
import {
  CARD_PAGES,
  pageControls,
  pageEntries,
  readPage,
} from "@/app/lib/pageSizes";
import { useDebouncedValue } from "./debounce.hooks";

export const EXERCISE_DIFFICULTIES: Difficulty[] = [
  "beginner",
  "intermediate",
  "advanced",
];
export const EXERCISE_TYPES: ExerciseType[] = [
  "coding",
  "debugging",
  "project",
];
export const EXERCISE_PROGRESS: Record<ExerciseProgressFilter, string> = {
  not_started: "Not started",
  attempted: "Attempted",
  passed: "Passed",
};

export const EXERCISE_SORTS = {
  curriculum: { label: "Course order", query: { sort: "curriculum" } },
  newest: {
    label: "Newest",
    query: { orderBy: "createdAt", orderType: "desc" },
  },
  title: { label: "Title A–Z", query: { orderBy: "title", orderType: "asc" } },
  marks: {
    label: "Most marks",
    query: { orderBy: "maxScore", orderType: "desc" },
  },
} satisfies Record<string, { label: string; query: ExerciseQuery }>;
export type ExerciseSort = keyof typeof EXERCISE_SORTS;
const DEFAULT_SORT: ExerciseSort = "curriculum";

export interface ExerciseFilters {
  search: string;
  learningPathId: string;
  language: string;
  progress: ExerciseProgressFilter | "";
  difficulty: Difficulty | "";
  exerciseType: ExerciseType | "";
  sort: ExerciseSort;
  page: number;
  pageSize: number;
}

const oneOf = <T extends string>(
  value: string | null,
  allowed: readonly T[],
) => (allowed.includes(value as T) ? (value as T) : undefined);

/**
 * The exercise list's filters, kept in the URL so they survive a trip to the
 * IDE and back. Changing any filter returns to the first page.
 */
export function useExerciseFilters() {
  const [params, setParams] = useSearchParams();
  const path = params.get("path") ?? undefined;
  const filters: ExerciseFilters = {
    search: params.get("q") ?? "",
    learningPathId: isUuid(path) ? path : "",
    // Any name is safe to send; one no exercise uses simply matches nothing.
    language: params.get("language")?.trim().toLowerCase().slice(0, 100) ?? "",
    progress:
      oneOf(
        params.get("progress"),
        Object.keys(EXERCISE_PROGRESS) as ExerciseProgressFilter[],
      ) ?? "",
    difficulty: oneOf(params.get("difficulty"), EXERCISE_DIFFICULTIES) ?? "",
    exerciseType: oneOf(params.get("type"), EXERCISE_TYPES) ?? "",
    sort:
      oneOf(
        params.get("sort"),
        Object.keys(EXERCISE_SORTS) as ExerciseSort[],
      ) ?? DEFAULT_SORT,
    ...readPage(params, CARD_PAGES),
  };
  const search = useDebouncedValue(filters.search.trim());

  const update = (changes: Partial<ExerciseFilters>) => {
    const next = { ...filters, page: 1, ...changes };
    const entries: [string, string][] = [
      ["q", next.search],
      ["path", next.learningPathId],
      ["language", next.language],
      ["progress", next.progress],
      ["difficulty", next.difficulty],
      ["type", next.exerciseType],
      ["sort", next.sort === DEFAULT_SORT ? "" : next.sort],
      ...pageEntries(next, CARD_PAGES),
    ];
    // Typing replaces the history entry; each other change gets its own.
    setParams(new URLSearchParams(entries.filter(([, value]) => value)), {
      replace: "search" in changes,
    });
  };

  const query: ExerciseQuery = {
    page: filters.page,
    limit: filters.pageSize,
    ...EXERCISE_SORTS[filters.sort].query,
    ...(search && { search }),
    ...(filters.learningPathId && { learningPathId: filters.learningPathId }),
    ...(filters.language && { language: [filters.language] }),
    ...(filters.progress && { progress: filters.progress }),
    ...(filters.difficulty && { difficulty: filters.difficulty }),
    ...(filters.exerciseType && { exerciseType: filters.exerciseType }),
  };

  return {
    filters,
    query,
    isFiltered: Boolean(
      search ||
      filters.learningPathId ||
      filters.language ||
      filters.progress ||
      filters.difficulty ||
      filters.exerciseType,
    ),
    update,
    pagination: (total: number) =>
      pageControls(filters, CARD_PAGES, total, update),
    clear: () =>
      update({
        search: "",
        learningPathId: "",
        language: "",
        progress: "",
        difficulty: "",
        exerciseType: "",
      }),
  };
}
