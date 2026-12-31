import { useLayoutEffect, useRef } from "react";
import { Alert } from "@/app/components/ui/alert";
import type { WorkspaceRunner } from "@/app/hooks/workspaceRunner.hooks";
import type { SourceLocation } from "@/app/lib/execution/types";
import { ConsoleLineView } from "./ConsoleLineView";
import { ExecutionErrors } from "./ExecutionErrors";

interface ConsoleOutputProps {
  /** Display name of the exercise language, e.g. "Python 3.12". */
  languageName: string;
  runner: WorkspaceRunner;
  /** Paths in the workspace, so only places that exist become links. */
  filePaths: string[];
  onOpenLocation: (location: SourceLocation) => void;
}

export function ConsoleOutput({
  languageName,
  runner,
  filePaths,
  onOpenLocation,
}: ConsoleOutputProps) {
  const { canRun, phase, lines, errors, result, status, ranPlan } = runner;
  const log = useRef<HTMLDivElement>(null);
  // Follows new output unless the learner has scrolled up to read.
  const following = useRef(true);

  useLayoutEffect(() => {
    if (following.current && log.current) {
      log.current.scrollTop = log.current.scrollHeight;
    }
  }, [lines.length, errors.length]);

  const openLocation = (location: SourceLocation) =>
    filePaths.includes(location.file)
      ? () => onOpenLocation(location)
      : undefined;
  const isEmpty = !lines.length && !errors.length;

  return (
    <div
      ref={log}
      role="log"
      aria-label="Console output"
      aria-live="polite"
      onScroll={({ currentTarget: el }) => {
        following.current =
          el.scrollHeight - el.scrollTop - el.clientHeight < 24;
      }}
      className="h-full overflow-y-auto px-4 py-3 text-[13px] leading-6"
    >
      {!canRun ? (
        <Alert variant="info" title="Run isn't available for this exercise yet">
          {languageName} runs on the server, which arrives with submissions.
          Your work is saved in this browser.
        </Alert>
      ) : phase === "idle" && !result && isEmpty ? (
        <p className="font-mono text-muted-foreground">
          Press Run to execute your code. Output appears here.
        </p>
      ) : (
        <>
          {phase === "compiling" && status && (
            <p className="font-mono text-muted-foreground">{status.label}…</p>
          )}
          {lines.map((line, index) => (
            <ConsoleLineView
              key={index}
              line={line}
              openLocation={openLocation}
            />
          ))}
          <ExecutionErrors
            status={result?.status}
            errors={errors}
            openLocation={openLocation}
          />
          {result?.status === "succeeded" &&
            result.lines.length === 0 &&
            ranPlan?.mode === "console" && (
              <p className="font-mono text-muted-foreground">
                Finished with no output — try printing something.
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
