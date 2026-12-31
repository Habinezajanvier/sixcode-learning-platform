import { cn } from "@/app/components/ui/utils";
import { visibleWhitespace, type OutputLine } from "@/app/lib/outputDiff";

interface ComparedTextProps {
  lines: OutputLine[];
  className?: string;
}

/** Text whose differing lines are marked, with their whitespace drawn as symbols. */
export function ComparedText({ lines, className }: ComparedTextProps) {
  return (
    <pre className={className}>
      {lines.map((line, index) => (
        <span
          key={index}
          className={cn(
            "block border-l-2 border-transparent pl-1",
            line.differs && "border-destructive bg-destructive/10",
          )}
        >
          {line.differs ? (
            <>
              {visibleWhitespace(line.text).map((segment, i) =>
                segment.whitespace ? (
                  <span key={i} className="text-muted-foreground">
                    {segment.text}
                  </span>
                ) : (
                  segment.text
                ),
              )}
              {line.lineBreak && (
                <span className="text-muted-foreground">↵</span>
              )}
              <span className="sr-only"> (differs)</span>
            </>
          ) : (
            line.text || " "
          )}
        </span>
      ))}
    </pre>
  );
}
