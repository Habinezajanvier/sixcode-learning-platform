import { Alert } from "@/app/components/ui/alert";
import { cn } from "@/app/components/ui/utils";
import type {
  ConsoleLevel,
  ConsoleLine,
  ExecutionError,
  RunResult,
} from "@/app/lib/execution/types";
import type { RunPhase } from "@/app/hooks/codeRunner.hooks";

const LEVEL_CLASS: Record<ConsoleLevel, string> = {
  log: "text-foreground",
  info: "text-info",
  warn: "text-warning",
  error: "text-destructive",
};

const where = ({ file, line, column }: ExecutionError) =>
  file ? `${file}${line ? `:${line}${column ? `:${column}` : ""}` : ""}` : "";

interface ConsoleOutputProps {
  /** Display name of the exercise language, e.g. "Python 3.12". */
  languageName: string;
  canRun: boolean;
  phase: RunPhase;
  lines: ConsoleLine[];
  result: RunResult | null;
  /** The run renders a page, so silence here is expected. */
  isPreview?: boolean;
  /** Shown before the code starts, e.g. "Starting Python…". */
  preparingLabel?: string;
}

export function ConsoleOutput({
  languageName,
  canRun,
  phase,
  lines,
  result,
  isPreview,
  preparingLabel = "Compiling…",
}: ConsoleOutputProps) {
  // Runtime errors already appear in the stream, where they happened.
  const errors = result?.errors.filter((e) => e.kind !== "runtime") ?? [];
  const idle = phase === "idle" && !result;

  return (
    <div
      role="log"
      aria-label="Console output"
      aria-live="polite"
      className="h-full overflow-y-auto px-4 py-3 text-[13px] leading-6"
    >
      {!canRun ? (
        <Alert variant="info" title="Run isn't available for this exercise yet">
          {languageName} runs on the server, which arrives with submissions.
          Your work is saved in this browser.
        </Alert>
      ) : idle ? (
        <p className="font-mono text-muted-foreground">
          Press Run to execute your code. Output appears here.
        </p>
      ) : (
        <>
          {phase === "compiling" && (
            <p className="font-mono text-muted-foreground">{preparingLabel}</p>
          )}
          {lines.map((line, index) => (
            <pre
              key={index}
              className={cn(
                "font-mono wrap-break-word whitespace-pre-wrap",
                LEVEL_CLASS[line.level],
              )}
            >
              {line.text}
            </pre>
          ))}
          {result?.status === "compile-error" && (
            <p className="font-mono text-destructive">
              Your code didn't compile:
            </p>
          )}
          {result?.status === "unavailable" && (
            <p className="font-mono text-warning">
              The runner couldn't start, so your code didn't run:
            </p>
          )}
          {errors.map((error, index) => (
            <pre
              key={index}
              className={cn(
                "font-mono wrap-break-word whitespace-pre-wrap",
                error.kind === "setup" ? "text-warning" : "text-destructive",
              )}
            >
              {where(error) && (
                <span className="text-muted-foreground">{where(error)} </span>
              )}
              {error.message}
            </pre>
          ))}
          {result?.status === "succeeded" &&
            lines.length === 0 &&
            !isPreview && (
              <p className="font-mono text-muted-foreground">
                Finished with no output — try adding a console.log().
              </p>
            )}
          {result?.status === "stopped" && (
            <p className="font-mono text-muted-foreground">Stopped.</p>
          )}
        </>
      )}
    </div>
  );
}
