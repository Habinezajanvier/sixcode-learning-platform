import { SearchField } from "@/app/components/ui/search-field";
import { Select } from "@/app/components/ui/select";
import {
  EXERCISE_DIFFICULTIES,
  EXERCISE_PROGRESS,
  EXERCISE_SORTS,
  EXERCISE_TYPES,
  type ExerciseFilters as Filters,
  type ExerciseSort,
} from "@/app/hooks/exerciseFilters.hooks";
import {
  useExerciseLanguages,
  useLearningPaths,
} from "@/app/hooks/learning.hooks";
import { MAX_PAGE_SIZE } from "@/app/lib/api/request";
import { languageLabel } from "@/app/lib/learning";

const capitalise = (value: string) => value[0].toUpperCase() + value.slice(1);

interface ExerciseFiltersProps {
  filters: Filters;
  onChange: (changes: Partial<Filters>) => void;
}

export function ExerciseFilters({ filters, onChange }: ExerciseFiltersProps) {
  // Options only; if either list fails, its filter offers just "All".
  const { data: paths } = useLearningPaths({
    status: "published",
    limit: MAX_PAGE_SIZE,
    orderBy: "title",
    orderType: "asc",
  });
  const { data: languages } = useExerciseLanguages();
  const languageOptions = languages?.map((row) => row.language) ?? [];
  if (filters.language && !languageOptions.includes(filters.language)) {
    languageOptions.push(filters.language);
  }

  return (
    <div role="search" className="space-y-3">
      <SearchField
        value={filters.search}
        onChange={(search) => onChange({ search })}
        label="Search exercises"
        placeholder="Search by title"
        className="md:w-96"
      />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
        <Select
          aria-label="Learning path"
          value={filters.learningPathId}
          onChange={(e) => onChange({ learningPathId: e.target.value })}
        >
          <option value="">All paths</option>
          {paths?.data.map((path) => (
            <option key={path.id} value={path.id}>
              {path.title}
            </option>
          ))}
        </Select>
        <Select
          aria-label="Language"
          value={filters.language}
          onChange={(e) => onChange({ language: e.target.value })}
        >
          <option value="">All languages</option>
          {languageOptions.map((language) => (
            <option key={language} value={language}>
              {languageLabel(language)}
            </option>
          ))}
        </Select>
        <Select
          aria-label="Your progress"
          value={filters.progress}
          onChange={(e) =>
            onChange({ progress: e.target.value as Filters["progress"] })
          }
        >
          <option value="">Any progress</option>
          {Object.entries(EXERCISE_PROGRESS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </Select>
        <Select
          aria-label="Difficulty"
          value={filters.difficulty}
          onChange={(e) =>
            onChange({ difficulty: e.target.value as Filters["difficulty"] })
          }
        >
          <option value="">All levels</option>
          {EXERCISE_DIFFICULTIES.map((level) => (
            <option key={level} value={level}>
              {capitalise(level)}
            </option>
          ))}
        </Select>
        <Select
          aria-label="Type"
          value={filters.exerciseType}
          onChange={(e) =>
            onChange({
              exerciseType: e.target.value as Filters["exerciseType"],
            })
          }
        >
          <option value="">All types</option>
          {EXERCISE_TYPES.map((type) => (
            <option key={type} value={type}>
              {capitalise(type)}
            </option>
          ))}
        </Select>
        <Select
          aria-label="Sort by"
          value={filters.sort}
          onChange={(e) => onChange({ sort: e.target.value as ExerciseSort })}
        >
          {Object.entries(EXERCISE_SORTS).map(([value, { label }]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </Select>
      </div>
    </div>
  );
}
