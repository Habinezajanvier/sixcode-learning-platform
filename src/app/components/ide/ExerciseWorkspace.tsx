import { useExerciseSubmission } from "@/app/hooks/exerciseSubmission.hooks";
import { useExerciseWorkspace } from "@/app/hooks/exerciseWorkspace.hooks";
import { useWorkspacePanels } from "@/app/hooks/ide.hooks";
import { useWorkspaceRunner } from "@/app/hooks/workspaceRunner.hooks";
import { IdeHeader } from "./IdeHeader";
import { SubmissionHistory } from "./SubmissionHistory";
import { WorkspaceView } from "./WorkspaceView";

interface ExerciseWorkspaceProps {
  exercise: IExerciseDetail;
  languageId?: string;
  onLanguageChange: (languageId: string) => void;
}

/** The practice IDE for one exercise in one language; remount it to switch either. */
export function ExerciseWorkspace({
  exercise,
  languageId,
  onLanguageChange,
}: ExerciseWorkspaceProps) {
  const workspace = useExerciseWorkspace(exercise, languageId);
  const panels = useWorkspacePanels();
  const runner = useWorkspaceRunner(workspace, panels.showOutput);
  const submission = useExerciseSubmission(exercise, workspace, () =>
    panels.showOutput("results"),
  );

  return (
    <WorkspaceView
      exercise={exercise}
      onLanguageChange={onLanguageChange}
      workspace={workspace}
      runner={runner}
      submission={submission}
      panels={panels}
      header={(onReset) => (
        <IdeHeader
          exercise={exercise}
          submission={submission}
          canRun={runner.canRun}
          isRunning={runner.isRunning}
          isDirty={workspace.isDirty}
          onRun={runner.run}
          onReset={onReset}
        />
      )}
      history={<SubmissionHistory exerciseId={exercise.id} />}
    />
  );
}
