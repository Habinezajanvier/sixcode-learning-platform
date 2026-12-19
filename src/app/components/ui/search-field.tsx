import { Search } from "lucide-react";
import { cn } from "./utils";

interface SearchFieldProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  label?: string;
  className?: string;
}

export function SearchField({
  value,
  onChange,
  placeholder = "Search...",
  label,
  className,
}: SearchFieldProps) {
  return (
    <div
      className={cn(
        "flex w-full items-center gap-2.5 rounded-full border border-border px-4 py-2 md:w-auto",
        className,
      )}
    >
      <Search className="size-[18px] shrink-0 text-muted-foreground" />
      <input
        type="text"
        placeholder={placeholder}
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full min-w-0 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground md:w-48"
      />
    </div>
  );
}
