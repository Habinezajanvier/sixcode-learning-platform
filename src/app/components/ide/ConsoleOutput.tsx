import { Alert } from "@/app/components/ui/alert";
import { cn } from "@/app/components/ui/utils";
import type { ConsoleLevel, RunResult } from "@/app/lib/codeRunner";

const LEVEL_CLASS: Record<ConsoleLevel, string> = {
  log: "text-foreground",
  info: "text-info",
  warn: "text-warning",
  error: "text-destructive",
};

interface ConsoleOutputProps {
  /** Display name of the exercise language, e.g. "Python 3.12". */
  languageName: string;
  canRun: boolean;
  result: RunResult | null;
}

export function ConsoleOutput({
  languageName,
  canRun,
  result,
}: ConsoleOutputProps) {
  return (
    <div
      role="log"
      aria-label="Console output"
      aria-live="polite"
      className="h-full overflow-y-auto px-4 py-3 text-[13px] leading-6"
    >
      {!canRun ? (
        <Alert variant="info" title="Run isn't available for this language yet">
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
              "font-mono wrap-break-word whitespace-pre-wrap",
              LEVEL_CLASS[line.level],
            )}
          >
            {line.text}
          </pre>
        ))
      )}
    </div>
  );
}
