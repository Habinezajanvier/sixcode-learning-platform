import type { SourceLocation } from "@/app/lib/execution/types";

interface SourceLinkProps {
  location: SourceLocation;
  /** Left out when the file isn't in the workspace; the place then shows as text. */
  onOpen?: (location: SourceLocation) => void;
}

export function SourceLink({ location, onOpen }: SourceLinkProps) {
  const { file, line, column } = location;
  const text = `${file}:${line}${column ? `:${column}` : ""}`;
  if (!onOpen) return <span className="text-muted-foreground">{text}</span>;

  return (
    <button
      type="button"
      onClick={() => onOpen(location)}
      aria-label={`Go to ${file}, line ${line}`}
      className="rounded-sm text-muted-foreground underline decoration-dotted underline-offset-2 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
    >
      {text}
    </button>
  );
}
