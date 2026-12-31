import { Play, RotateCcw, Send } from "lucide-react";
import { ThemeToggle } from "@/app/components/layout/ThemeToggle";
import { UserMenu } from "@/app/components/layout/UserMenu";
import { Button } from "@/app/components/ui/button";
import { Spinner } from "@/app/components/ui/spinner";
import type { WorkspaceSubmission } from "@/app/hooks/exerciseSubmission.hooks";

const submitTitle = ({
  available,
  unavailableReason,
  inProgress,
}: WorkspaceSubmission) =>
  !available
    ? (unavailableReason ?? undefined)
    : inProgress
      ? "Your last submission is still being checked"
      : "Submit for assessment";

export interface IdeActionsProps {
  submission: WorkspaceSubmission;
  canRun: boolean;
  isRunning: boolean;
  isDirty: boolean;
  onRun: () => void;
  onReset: () => void;
}

/** Reset, Run and Submit, then the theme and account menus: the right of every IDE header. */
export function IdeActions({
  submission,
  canRun,
  isRunning,
  isDirty,
  onRun,
  onReset,
}: IdeActionsProps) {
  return (
    <>
      <Button
        variant="neutral"
        size="sm"
        disabled={!isDirty}
        onClick={onReset}
        aria-label="Reset to starter code"
      >
        <RotateCcw />
        <span className="hidden sm:inline">Reset</span>
      </Button>
      <Button
        variant="neutral"
        size="sm"
        disabled={!canRun || isRunning}
        onClick={onRun}
        title={canRun ? "Run (Ctrl/⌘ + Enter)" : undefined}
        aria-busy={isRunning}
      >
        {isRunning ? <Spinner decorative className="text-current" /> : <Play />}
        Run
      </Button>
      <Button
        size="sm"
        disabled={
          !submission.available ||
          submission.isSubmitting ||
          submission.inProgress
        }
        onClick={submission.submit}
        aria-label="Submit"
        aria-busy={submission.isSubmitting}
        title={submitTitle(submission)}
      >
        {submission.isSubmitting ? (
          <Spinner decorative className="text-current" />
        ) : (
          <Send />
        )}
        <span className="hidden sm:inline">Submit</span>
      </Button>
      <div className="hidden sm:contents">
        <ThemeToggle />
      </div>
      <UserMenu />
    </>
  );
}
