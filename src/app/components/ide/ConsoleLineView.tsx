import { cn } from "@/app/components/ui/utils";
import { tracebackFrame } from "@/app/lib/execution/traceback";
import type {
  ConsoleLevel,
  ConsoleLine,
  SourceLocation,
} from "@/app/lib/execution/types";
import { SourceLink } from "./SourceLink";

const LEVEL_CLASS: Record<ConsoleLevel, string> = {
  log: "text-foreground",
  info: "text-info",
  warn: "text-warning",
  error: "text-destructive",
};

interface ConsoleLineViewProps {
  line: ConsoleLine;
  /** Opens a traceback frame's file; frames of other files stay plain text. */
  openLocation: (location: SourceLocation) => (() => void) | undefined;
}

export function ConsoleLineView({ line, openLocation }: ConsoleLineViewProps) {
  const rows = line.level === "error" ? line.text.split("\n") : [line.text];

  return (
    <pre
      className={cn(
        "font-mono wrap-break-word whitespace-pre-wrap",
        LEVEL_CLASS[line.level],
      )}
    >
      {rows.map((row, index) => {
        const frame = tracebackFrame(row);
        const open = frame && openLocation(frame);
        return (
          <span key={index} className="block">
            {frame && open ? (
              <>
                {row.slice(0, row.indexOf("File"))}
                <SourceLink location={frame} onOpen={open} />
                {row.slice(
                  row.indexOf(", line") + `, line ${frame.line}`.length,
                )}
              </>
            ) : (
              row
            )}
          </span>
        );
      })}
    </pre>
  );
}
