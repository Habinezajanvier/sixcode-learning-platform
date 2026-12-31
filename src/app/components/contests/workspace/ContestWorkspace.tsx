import { WorkspaceView } from "@/app/components/ide/WorkspaceView";
import { useContestExerciseSubmission } from "@/app/hooks/contestSubmission.hooks";
import { useExerciseWorkspace } from "@/app/hooks/exerciseWorkspace.hooks";
import { useWorkspacePanels } from "@/app/hooks/ide.hooks";
import { useWorkspaceRunner } from "@/app/hooks/workspaceRunner.hooks";
import { ContestBanner } from "./ContestBanner";
import { ContestIdeHeader } from "./ContestIdeHeader";
import { ContestSubmissionHistory } from "./ContestSubmissionHistory";

export interface ContestWorkspaceProps {
  contest: IContestDetail;
  contestExercise: IContestExercise;
  exercise: IExerciseDetail;
  registration: IContestRegistration | null | undefined;
  /** When the registration (and its server time) arrived, by this device's clock. */
  registrationReceivedAt: number;
  languageId?: string;
  onLanguageChange: (languageId: string) => void;
}

/**
 * The exercise IDE inside a contest: the same editor, files, runs and results, with
 * the contest's own drafts, submissions, points and clock.
 */
export function ContestWorkspace({
  contest,
  contestExercise,
  exercise,
  registration,
  registrationReceivedAt,
  languageId,
  onLanguageChange,
}: ContestWorkspaceProps) {
  const workspace = useExerciseWorkspace(exercise, languageId, contest.id);
  const panels = useWorkspacePanels();
  const runner = useWorkspaceRunner(workspace, panels.showOutput);
  const submission = useContestExerciseSubmission(
    contest,
    contestExercise,
    registration,
    workspace,
    () => panels.showOutput("results"),
  );

  return (
    <WorkspaceView
      exercise={exercise}
      onLanguageChange={onLanguageChange}
      workspace={workspace}
      runner={runner}
      submission={submission}
      panels={panels}
      banner={
        <ContestBanner contest={contest} contestExercise={contestExercise} />
      }
      header={(onReset) => (
        <ContestIdeHeader
          contest={contest}
          contestExercise={contestExercise}
          registration={registration}
          registrationReceivedAt={registrationReceivedAt}
          submission={submission}
          canRun={runner.canRun}
          isRunning={runner.isRunning}
          isDirty={workspace.isDirty}
          onRun={runner.run}
          onReset={onReset}
        />
      )}
      history={
        <ContestSubmissionHistory
          contestId={contest.id}
          contestExerciseId={contestExercise.id}
        />
      }
    />
  );
}
