import { Select } from "@/app/components/ui/select";
import {
  EXERCISE_VISIBILITY_OPTIONS,
  PUBLICATION_STATUSES,
  publicationStatus,
} from "@/app/lib/content";

interface Filters {
  status: PublicationStatus | "";
  visibility: ExerciseVisibility | "";
}

interface ManagedExerciseFiltersProps {
  filters: Filters;
  onChange: (changes: Partial<Filters>) => void;
}

export function ManagedExerciseFilters({
  filters,
  onChange,
}: ManagedExerciseFiltersProps) {
  return (
    <>
      <Select
        size="sm"
        aria-label="Status"
        value={filters.status}
        onChange={(event) =>
          onChange({ status: event.target.value as Filters["status"] })
        }
      >
        <option value="">Any status</option>
        {PUBLICATION_STATUSES.map((value) => (
          <option key={value} value={value}>
            {publicationStatus(value).label}
          </option>
        ))}
      </Select>
      <Select
        size="sm"
        aria-label="Appears in"
        value={filters.visibility}
        onChange={(event) =>
          onChange({ visibility: event.target.value as Filters["visibility"] })
        }
      >
        <option value="">Appears anywhere</option>
        {EXERCISE_VISIBILITY_OPTIONS.map(({ value, label }) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </Select>
    </>
  );
}
