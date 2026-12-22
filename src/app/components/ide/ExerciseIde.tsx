import { useCallback, useEffect, useState } from "react";
import { CodeEditor } from "@/app/components/ui/code-editor";
import { cn } from "@/app/components/ui/utils";
import {
  useCodeRunner,
  useExerciseWorkspace,
} from "@/app/hooks/exerciseWorkspace.hooks";
import { ConsolePanel } from "./ConsolePanel";
import { FileTabs } from "./FileTabs";
import { IdeHeader } from "./IdeHeader";
import { InstructionsPanel } from "./InstructionsPanel";
import { PanelSwitcher, type IdePanel } from "./PanelSwitcher";

const modelPath = (exerciseId: number, fileName: string) =>
  `file:///exercises/${exerciseId}/${fileName}`;

/** Mount with `key={exercise.id}` so switching exercises starts a fresh workspace. */
export function ExerciseIde({ exercise }: { exercise: IExerciseDetail }) {
  const workspace = useExerciseWorkspace(exercise);
  const runner = useCodeRunner(exercise.language);
  const [panel, setPanel] = useState<IdePanel>("code");
  const { activeFile, drafts, readDraft } = workspace;
  const { canRun, isRunning, run: execute } = runner;

  const run = useCallback(() => {
    if (!canRun || isRunning) return;
    setPanel("console");
    void execute(readDraft(exercise.entryFile));
  }, [canRun, isRunning, execute, readDraft, exercise.entryFile]);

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

  const reset = () => {
    if (window.confirm("Discard your changes and restore the starter code?")) {
      workspace.resetAll();
      runner.clear();
    }
  };

  return (
    <>
      <IdeHeader
        exercise={exercise}
        canRun={canRun}
        isRunning={isRunning}
        isDirty={workspace.isDirty}
        onRun={run}
        onReset={reset}
      />
      <PanelSwitcher active={panel} onChange={setPanel} />

      <div className="grid min-h-0 flex-1 grid-rows-[minmax(0,1fr)] lg:grid-cols-[minmax(20rem,26rem)_1fr]">
        <InstructionsPanel
          exercise={exercise}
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
            <FileTabs
              files={exercise.files}
              activeFile={activeFile.name}
              onSelect={workspace.setActiveFileName}
            />
            <div className="relative min-h-0 flex-1">
              <CodeEditor
                path={modelPath(exercise.id, activeFile.name)}
                language={activeFile.language}
                value={drafts[activeFile.name]}
                onChange={workspace.updateActiveFile}
                readOnly={activeFile.readOnly}
                siblingFiles={exercise.files.map((file) => ({
                  path: modelPath(exercise.id, file.name),
                  language: file.language,
                  value: drafts[file.name],
                }))}
                aria-label={`Editor for ${activeFile.name}`}
                height="100%"
                className="absolute inset-0 rounded-none border-0"
              />
            </div>
          </div>

          <ConsolePanel
            language={exercise.language}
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
    </>
  );
}
