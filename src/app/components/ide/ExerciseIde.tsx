import { useCallback, useState } from "react";
import { ConfirmDialog } from "@/app/components/ui/confirm-dialog";
import { canRunInBrowser } from "@/app/lib/exercise";
import { languageLabel } from "@/app/lib/learning";
import {
  useCodeRunner,
  useExerciseWorkspace,
  useRunShortcut,
} from "@/app/hooks/exerciseWorkspace.hooks";
import { DraftNotice } from "./DraftNotice";
import { FileExplorer } from "./FileExplorer";
import { IdeHeader } from "./IdeHeader";
import { InstructionsPanel } from "./InstructionsPanel";
import { OutputPanel, type OutputTab } from "./OutputPanel";
import { PanelSwitcher, type IdePanel } from "./PanelSwitcher";
import { WorkspaceEditor } from "./WorkspaceEditor";
import { WorkspaceLayout } from "./WorkspaceLayout";

/** Mount with `key={exercise.id}` so switching exercises starts a fresh workspace. */
export function ExerciseIde({ exercise }: { exercise: IExerciseDetail }) {
  const workspace = useExerciseWorkspace(exercise);
  const { language, files, entry, activeFile, readDraft } = workspace;
  const runner = useCodeRunner(canRunInBrowser(language) && !!entry);
  const [panel, setPanel] = useState<IdePanel>("code");
  const [outputTab, setOutputTab] = useState<OutputTab>("console");
  const [confirmingReset, setConfirmingReset] = useState(false);
  const { canRun, isRunning, run: execute } = runner;
  const entryPath = entry?.filePath;

  const run = useCallback(() => {
    if (!canRun || isRunning || !entryPath) return;
    setPanel("output");
    setOutputTab("console");
    void execute(readDraft(entryPath));
  }, [canRun, isRunning, execute, readDraft, entryPath]);

  useRunShortcut(run);

  const openFile = (path: string) => {
    workspace.setActivePath(path);
    setPanel("code");
  };

  return (
    <>
      <IdeHeader
        exercise={exercise}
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
            files={files}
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
              language={language}
              files={files}
              activeFile={activeFile}
              drafts={workspace.drafts}
              onSelect={workspace.setActivePath}
              onChange={workspace.updateActiveFile}
              className="flex min-h-0 flex-1"
            />
          </>
        }
        output={
          <OutputPanel
            exerciseId={exercise.id}
            tab={outputTab}
            onTabChange={setOutputTab}
            languageName={
              language
                ? languageLabel(
                    language.executionProfile.language,
                    language.executionProfile.languageVersion,
                  )
                : "This exercise"
            }
            canRun={canRun}
            result={runner.result}
            onClear={runner.clear}
            maxScore={exercise.maxScore}
            className="min-h-0 flex-1"
          />
        }
      />

      <ConfirmDialog
        open={confirmingReset}
        onOpenChange={setConfirmingReset}
        title="Restore the starter code?"
        description="Your changes to every file in this exercise will be discarded. This can't be undone."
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
