import { cn } from "@/app/components/ui/utils";
import { highlightLine, type CodeTokenKind } from "@/app/lib/highlight";

const TOKEN_CLASS: Record<CodeTokenKind, string | undefined> = {
  keyword: "text-brand",
  string: "text-warning",
  comment: "text-muted-foreground italic",
  plain: undefined,
};

interface CodeLinesProps {
  code: string;
  /** Marked, with a caret at its end, as the line being written. */
  focusLine?: number;
  /** Smaller and without line numbers, for narrow illustrations. */
  compact?: boolean;
}

export function CodeLines({
  code,
  focusLine,
  compact = false,
}: CodeLinesProps) {
  return (
    <pre
      className={cn(
        "min-w-max font-mono",
        compact ? "text-xs leading-6" : "py-4 text-[13px] leading-7",
      )}
    >
      <code>
        {code.split("\n").map((line, index) => {
          const focused = index + 1 === focusLine;
          return (
            <span
              key={index}
              className={cn(
                "block",
                compact ? "px-4" : "pr-6",
                focused && "bg-brand/5 dark:bg-brand/10",
              )}
            >
              {!compact && (
                <span
                  aria-hidden
                  className={cn(
                    "mr-5 inline-block w-10 text-right text-muted-foreground select-none",
                    focused && "text-brand",
                  )}
                >
                  {index + 1}
                </span>
              )}
              {highlightLine(line).map((token, i) => (
                <span key={i} className={TOKEN_CLASS[token.kind]}>
                  {token.text}
                </span>
              ))}
              {focused && (
                <span
                  aria-hidden
                  className="ml-px inline-block h-4 w-0.5 translate-y-0.5 bg-brand motion-safe:animate-pulse"
                />
              )}
              {"\n"}
            </span>
          );
        })}
      </code>
    </pre>
  );
}
