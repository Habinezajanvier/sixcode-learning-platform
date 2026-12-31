import { useState } from "react";
import { ConfirmDialog } from "@/app/components/ui/confirm-dialog";
import type { WorkspaceSubmission } from "@/app/hooks/exerciseSubmission.hooks";
import type { ExerciseWorkspaceState } from "@/app/hooks/exerciseWorkspace.hooks";
import { useIdeShortcuts, type WorkspacePanels } from "@/app/hooks/ide.hooks";
import type { WorkspaceRunner } from "@/app/hooks/workspaceRunner.hooks";
import type { SourceLocation } from "@/app/lib/execution/types";
import { DraftNotice } from "./DraftNotice";
import { FileActionDialogs, type FileAction } from "./FileActionDialogs";
import { FileExplorer } from "./FileExplorer";
import { InstructionsPanel } from "./InstructionsPanel";
import { OutputPanel } from "./OutputPanel";
import { PanelSwitcher } from "./PanelSwitcher";
import { WorkspaceEditor } from "./WorkspaceEditor";
import { WorkspaceLayout } from "./WorkspaceLayout";

interface WorkspaceViewProps {
  exercise: IExerciseDetail;
  onLanguageChange: (languageId: string) => void;
  workspace: ExerciseWorkspaceState;
  runner: WorkspaceRunner;
  submission: WorkspaceSubmission;
  panels: WorkspacePanels;
  /** The header, given the reset its button asks to confirm. */
  header: (onReset: () => void) => React.ReactNode;
  /** The History tab's content. */
  history: React.ReactNode;
  /** Shown above the instructions, e.g. that this is a contest exercise. */
  banner?: React.ReactNode;
}

/** The IDE's panels for one exercise in one language, for practice or a contest. */
export function WorkspaceView({
  exercise,
  onLanguageChange,
  workspace,
  runner,
  submission,
  panels,
  header,
  history,
  banner,
}: WorkspaceViewProps) {
  const { language, files, entry, activeFile } = workspace;
  const { panel, setPanel, outputTab, setOutputTab } = panels;
  const [confirmingReset, setConfirmingReset] = useState(false);
  const [fileAction, setFileAction] = useState<FileAction | null>(null);
  const [reveal, setReveal] = useState<SourceLocation | null>(null);

  useIdeShortcuts(runner.run);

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
      {header(() => setConfirmingReset(true))}
      <PanelSwitcher active={panel} onChange={setPanel} />

      <WorkspaceLayout
        panel={panel}
        instructions={
          <div className="flex min-w-0 flex-1 flex-col">
            {banner}
            <InstructionsPanel
              exercise={exercise}
              language={language}
              files={workspace.starters}
              entryPath={entry?.filePath}
              canRun={runner.canRun}
              onOpenFile={openFile}
              className="min-h-0 min-w-0 flex-1"
            />
          </div>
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
            tab={outputTab}
            onTabChange={setOutputTab}
            language={language}
            runner={runner}
            submission={submission}
            history={history}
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
