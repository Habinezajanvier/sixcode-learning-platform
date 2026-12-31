import { RotateCw, Square, Trash2 } from "lucide-react";
import { Button } from "@/app/components/ui/button";
import { StatusBadge } from "@/app/components/ui/status-badge";
import { Typography } from "@/app/components/ui/typography";
import type { WorkspaceRunner } from "@/app/hooks/workspaceRunner.hooks";

interface RunControlsProps {
  runner: WorkspaceRunner;
  /** The Preview tab is open, so the page can be reloaded. */
  onPreview: boolean;
}

/** The run's status, and stopping it, reloading its page or clearing its console. */
export function RunControls({ runner, onPreview }: RunControlsProps) {
  const { status, result, phase, ranPlan, lines, errors } = runner;
  const timed =
    result &&
    result.status !== "compile-error" &&
    result.status !== "unavailable";

  return (
    <div className="ml-auto flex min-w-0 items-center gap-1">
      <div role="status" className="flex min-w-0 items-center gap-2">
        {status && <StatusBadge tone={status.tone} label={status.label} />}
        {timed && (
          <Typography
            variant="caption"
            className="hidden truncate font-mono sm:block"
          >
            {ranPlan?.mode === "preview" ? "loaded in" : "in"}{" "}
            {result.durationMs} ms
          </Typography>
        )}
      </div>
      {phase === "running" && (
        <Button
          variant="ghost"
          size="icon"
          className="size-7"
          aria-label="Stop"
          title="Stop"
          onClick={runner.stop}
        >
          <Square className="size-3.5" />
        </Button>
      )}
      {onPreview ? (
        <Button
          variant="ghost"
          size="icon"
          className="size-7"
          aria-label="Reload page"
          title="Reload the page from the code you last ran"
          disabled={ranPlan?.mode !== "preview" || phase !== "idle"}
          onClick={runner.reload}
        >
          <RotateCw className="size-3.5" />
        </Button>
      ) : (
        <Button
          variant="ghost"
          size="icon"
          className="size-7"
          aria-label="Clear console"
          title="Clear console"
          disabled={!lines.length && !errors.length}
          onClick={runner.clearConsole}
        >
          <Trash2 className="size-3.5" />
        </Button>
      )}
    </div>
  );
}
