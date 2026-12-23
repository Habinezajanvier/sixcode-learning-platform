import { SearchField } from "@/app/components/ui/search-field";
import { Select } from "@/app/components/ui/select";

const DIFFICULTIES: Difficulty[] = ["beginner", "intermediate", "advanced"];

interface PathFiltersProps {
  search: string;
  onSearchChange: (search: string) => void;
  difficulty: Difficulty | "";
  onDifficultyChange: (difficulty: Difficulty | "") => void;
}

export function PathFilters({
  search,
  onSearchChange,
  difficulty,
  onDifficultyChange,
}: PathFiltersProps) {
  return (
    <div
      role="search"
      className="flex flex-col gap-3 sm:flex-row sm:items-center"
    >
      <SearchField
        value={search}
        onChange={onSearchChange}
        label="Search learning paths"
        placeholder="Search by title"
        className="sm:w-72"
      />
      <Select
        aria-label="Difficulty"
        value={difficulty}
        onChange={(e) => onDifficultyChange(e.target.value as Difficulty | "")}
        className="sm:w-48"
      >
        <option value="">All levels</option>
        {DIFFICULTIES.map((level) => (
          <option key={level} value={level}>
            {level[0].toUpperCase() + level.slice(1)}
          </option>
        ))}
      </Select>
    </div>
  );
}
