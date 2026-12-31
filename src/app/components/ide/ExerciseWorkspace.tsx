import { useCallback, useState } from "react";
import { ConfirmDialog } from "@/app/components/ui/confirm-dialog";
import { useExerciseWorkspace } from "@/app/hooks/exerciseWorkspace.hooks";
import { useExerciseSubmission } from "@/app/hooks/exerciseSubmission.hooks";
import { useWorkspaceRunner } from "@/app/hooks/workspaceRunner.hooks";
import { useIdeShortcuts } from "@/app/hooks/ide.hooks";
import type { SourceLocation } from "@/app/lib/execution/types";
import { DraftNotice } from "./DraftNotice";
import { FileActionDialogs, type FileAction } from "./FileActionDialogs";
import { FileExplorer } from "./FileExplorer";
import { IdeHeader } from "./IdeHeader";
import { InstructionsPanel } from "./InstructionsPanel";
import { OutputPanel, type OutputTab } from "./OutputPanel";
import { PanelSwitcher, type IdePanel } from "./PanelSwitcher";
import { WorkspaceEditor } from "./WorkspaceEditor";
import { WorkspaceLayout } from "./WorkspaceLayout";

interface ExerciseWorkspaceProps {
  exercise: IExerciseDetail;
  languageId?: string;
  onLanguageChange: (languageId: string) => void;
}

/** The IDE for one exercise in one language; remount it to switch either. */
export function ExerciseWorkspace({
  exercise,
  languageId,
  onLanguageChange,
}: ExerciseWorkspaceProps) {
  const workspace = useExerciseWorkspace(exercise, languageId);
  const { language, files, entry, activeFile } = workspace;
  const [panel, setPanel] = useState<IdePanel>("code");
  const [outputTab, setOutputTab] = useState<OutputTab>("console");
  const [confirmingReset, setConfirmingReset] = useState(false);
  const [fileAction, setFileAction] = useState<FileAction | null>(null);
  const [reveal, setReveal] = useState<SourceLocation | null>(null);
  const showOutput = useCallback((mode: OutputTab) => {
    setPanel("output");
    setOutputTab(mode);
  }, []);
  const runner = useWorkspaceRunner(workspace, showOutput);
  const submission = useExerciseSubmission(exercise, workspace, () =>
    showOutput("results"),
  );
  const { canRun, isRunning, run } = runner;
  const entryPath = entry?.filePath;

  useIdeShortcuts(run);

  const openFile = (path: string) => {
    if (!files.some((f) => f.filePath === path)) return;
    workspace.setActivePath(path);
    setPanel("code");
  };

  const openLocation = (location: SourceLocation) => {
    openFile(location.file);
    setReveal({ ...location });
  };

  return (
    <>
      <IdeHeader
        exercise={exercise}
        submission={submission}
        canRun={canRun}
        isRunning={isRunning}
        isDirty={workspace.isDirty}
        onRun={run}
        onReset={() => setConfirmingReset(true)}
      />
      <PanelSwitcher active={panel} onChange={setPanel} />

      <WorkspaceLayout
        panel={panel}
        instructions={
          <InstructionsPanel
            exercise={exercise}
            language={language}
            files={workspace.starters}
            entryPath={entryPath}
            canRun={canRun}
            onOpenFile={openFile}
            className="min-w-0 flex-1"
          />
        }
        explorer={
          files.length > 1 && (
            <FileExplorer
              files={files}
              activePath={activeFile?.filePath}
              onOpen={openFile}
              onAction={setFileAction}
              className="flex min-w-0 flex-1"
            />
          )
        }
        editor={
          <>
            <DraftNotice
              restored={workspace.restored && workspace.isDirty}
              syncedFromOtherTab={workspace.syncedFromOtherTab}
              saveFailed={workspace.saveFailed}
              onStartOver={() => setConfirmingReset(true)}
            />
            <WorkspaceEditor
              exerciseId={exercise.id}
              languages={exercise.languages}
              language={language}
              onLanguageChange={onLanguageChange}
              files={files}
              activeFile={activeFile}
              drafts={workspace.drafts}
              onSelect={workspace.setActivePath}
              onChange={workspace.updateActiveFile}
              onFileAction={setFileAction}
              reveal={reveal}
              className="flex min-h-0 flex-1"
            />
          </>
        }
        output={
          <OutputPanel
            exerciseId={exercise.id}
            tab={outputTab}
            onTabChange={setOutputTab}
            language={language}
            runner={runner}
            submission={submission}
            filePaths={files.map((f) => f.filePath)}
            onOpenLocation={openLocation}
            maxScore={exercise.maxScore}
            className="min-h-0 flex-1"
          />
        }
      />

      <FileActionDialogs
        action={fileAction}
        onClose={() => setFileAction(null)}
        files={files}
        onCreate={workspace.createFile}
        onRename={workspace.renameFile}
        onDelete={workspace.deleteFile}
      />
      <ConfirmDialog
        open={confirmingReset}
        onOpenChange={setConfirmingReset}
        title="Restore the starter code?"
        description="Your changes to every file will be discarded, files you added are removed and deleted starter files come back. This can't be undone."
        confirmLabel="Discard changes"
        variant="destructive"
        onConfirm={() => {
          workspace.resetAll();
          runner.clear();
        }}
      />
    </>
  );
}
