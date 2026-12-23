import { Terminal, Trash2 } from "lucide-react";
import { Alert } from "@/app/components/ui/alert";
import { Button } from "@/app/components/ui/button";
import { Typography } from "@/app/components/ui/typography";
import { cn } from "@/app/components/ui/utils";
import type { ConsoleLevel, RunResult } from "@/app/lib/codeRunner";

const LEVEL_CLASS: Record<ConsoleLevel, string> = {
  log: "text-foreground",
  info: "text-info",
  warn: "text-warning",
  error: "text-destructive",
};

interface ConsolePanelProps {
  /** Display name of the exercise language, e.g. "Python 3.12". */
  languageName: string;
  canRun: boolean;
  result: RunResult | null;
  onClear: () => void;
  className?: string;
}

export function ConsolePanel({
  languageName,
  canRun,
  result,
  onClear,
  className,
}: ConsolePanelProps) {
  return (
    <section aria-label="Console" className={cn("flex-col", className)}>
      <div className="flex h-10 shrink-0 items-center gap-2 border-b px-4">
        <Terminal className="size-4 text-muted-foreground" aria-hidden />
        <Typography variant="overline" className="font-mono">
          Console
        </Typography>
        {result && (
          <Typography variant="caption" className="ml-2 font-mono">
            finished in {result.durationMs} ms
          </Typography>
        )}
        <Button
          variant="ghost"
          size="icon"
          className="ml-auto size-7"
          aria-label="Clear console"
          disabled={!result}
          onClick={onClear}
        >
          <Trash2 className="size-3.5" />
        </Button>
      </div>

      <div
        role="log"
        aria-live="polite"
        className="min-h-0 flex-1 overflow-y-auto px-4 py-3 text-[13px] leading-6"
      >
        {!canRun ? (
          <Alert
            variant="info"
            title="Run isn't available for this language yet"
          >
            {languageName} runs on the server, which arrives with submissions.
            Your work is saved in this browser.
          </Alert>
        ) : !result ? (
          <p className="font-mono text-muted-foreground">
            Press Run to execute your code. Output appears here.
          </p>
        ) : result.lines.length === 0 ? (
          <p className="font-mono text-muted-foreground">
            Finished with no output — try adding a console.log().
          </p>
        ) : (
          result.lines.map((line, index) => (
            <pre
              key={index}
              className={cn(
                "font-mono break-words whitespace-pre-wrap",
                LEVEL_CLASS[line.level],
              )}
            >
              {line.text}
            </pre>
          ))
        )}
      </div>
    </section>
  );
}
