import { SearchField } from "@/app/components/ui/search-field";
import { Select } from "@/app/components/ui/select";
import { CONTEST_FILTERS, contestStatus } from "@/app/lib/contest";

interface ContestFiltersProps {
  search: string;
  onSearchChange: (search: string) => void;
  status: ContestStatus | "";
  onStatusChange: (status: ContestStatus | "") => void;
}

export function ContestFilters({
  search,
  onSearchChange,
  status,
  onStatusChange,
}: ContestFiltersProps) {
  return (
    <div
      role="search"
      className="flex flex-col gap-3 sm:flex-row sm:items-center"
    >
      <SearchField
        value={search}
        onChange={onSearchChange}
        label="Search contests"
        placeholder="Search by title"
        className="sm:w-72"
      />
      <Select
        aria-label="Status"
        value={status}
        onChange={(e) => onStatusChange(e.target.value as ContestStatus | "")}
        className="sm:w-56"
      >
        <option value="">All contests</option>
        {CONTEST_FILTERS.map((value) => (
          <option key={value} value={value}>
            {contestStatus(value).label}
          </option>
        ))}
      </Select>
    </div>
  );
}
