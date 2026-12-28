import { useCallback, useEffect, useState } from "react";
import { CodeEditor } from "@/app/components/ui/code-editor";
import { ConfirmDialog } from "@/app/components/ui/confirm-dialog";
import { EmptyState } from "@/app/components/ui/empty-state";
import { cn } from "@/app/components/ui/utils";
import { canRunInBrowser, editorLanguage } from "@/app/lib/exercise";
import { languageLabel } from "@/app/lib/learning";
import {
  useCodeRunner,
  useExerciseWorkspace,
} from "@/app/hooks/exerciseWorkspace.hooks";
import { ConsolePanel } from "./ConsolePanel";
import { FileTabs } from "./FileTabs";
import { IdeHeader } from "./IdeHeader";
import { InstructionsPanel } from "./InstructionsPanel";
import { PanelSwitcher, type IdePanel } from "./PanelSwitcher";

const modelPath = (exerciseId: string, filePath: string) =>
  `file:///exercises/${exerciseId}/${filePath}`;

/** Mount with `key={exercise.id}` so switching exercises starts a fresh workspace. */
export function ExerciseIde({ exercise }: { exercise: IExerciseDetail }) {
  const workspace = useExerciseWorkspace(exercise);
  const { language, files, entry, activeFile, drafts, readDraft } = workspace;
  const runner = useCodeRunner(canRunInBrowser(language) && !!entry);
  const [panel, setPanel] = useState<IdePanel>("code");
  const { canRun, isRunning, run: execute } = runner;
  const entryPath = entry?.filePath;

  const run = useCallback(() => {
    if (!canRun || isRunning || !entryPath) return;
    setPanel("console");
    void execute(readDraft(entryPath));
  }, [canRun, isRunning, execute, readDraft, entryPath]);

  // Capture phase, because Monaco claims Ctrl/⌘+Enter before the event bubbles.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
        event.preventDefault();
        event.stopPropagation();
        run();
      }
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [run]);

  const [confirmingReset, setConfirmingReset] = useState(false);
  const reset = () => {
    workspace.resetAll();
    runner.clear();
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

      <div className="grid min-h-0 flex-1 grid-rows-[minmax(0,1fr)] lg:grid-cols-[minmax(20rem,26rem)_1fr]">
        <InstructionsPanel
          exercise={exercise}
          language={language}
          files={files}
          entryPath={entryPath}
          canRun={canRun}
          onOpenFile={(path) => {
            workspace.setActivePath(path);
            setPanel("code");
          }}
          className={cn(
            "lg:block lg:border-r",
            panel !== "instructions" && "hidden",
          )}
        />

        <div
          className={cn(
            "min-h-0 flex-col lg:flex",
            panel === "instructions" ? "hidden" : "flex",
          )}
        >
          <div
            className={cn(
              "min-h-0 flex-1 flex-col lg:flex",
              panel === "code" ? "flex" : "hidden",
            )}
          >
            {activeFile ? (
              <>
                <FileTabs
                  files={files}
                  activePath={activeFile.filePath}
                  onSelect={workspace.setActivePath}
                />
                <div className="relative min-h-0 flex-1">
                  <CodeEditor
                    path={modelPath(exercise.id, activeFile.filePath)}
                    language={editorLanguage(activeFile, language)}
                    value={drafts[activeFile.filePath]}
                    onChange={workspace.updateActiveFile}
                    readOnly={activeFile.isReadOnly}
                    siblingFiles={files.map((file) => ({
                      path: modelPath(exercise.id, file.filePath),
                      language: editorLanguage(file, language),
                      value: drafts[file.filePath],
                    }))}
                    aria-label={`Editor for ${activeFile.filePath}`}
                    height="100%"
                    className="absolute inset-0 rounded-none border-0"
                  />
                </div>
              </>
            ) : (
              <EmptyState
                title="No starter files"
                description="This exercise has no files to edit yet."
                className="m-6"
              />
            )}
          </div>

          <ConsolePanel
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
            className={cn(
              "min-h-0 lg:flex lg:h-56 lg:flex-none lg:border-t",
              panel === "console" ? "flex flex-1" : "hidden",
            )}
          />
        </div>
      </div>

      <ConfirmDialog
        open={confirmingReset}
        onOpenChange={setConfirmingReset}
        title="Restore the starter code?"
        description="Your changes to every file in this exercise will be discarded. This can't be undone."
        confirmLabel="Discard changes"
        variant="destructive"
        onConfirm={reset}
      />
    </>
  );
}
