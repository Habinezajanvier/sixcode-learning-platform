import { useEffect, useRef, useState } from "react";
import { Alert } from "@/app/components/ui/alert";
import { CodeEditor } from "@/app/components/ui/code-editor";
import { EmptyState } from "@/app/components/ui/empty-state";
import type { CodeEditorHandle } from "@/app/components/ui/types/code-editor";
import { cn } from "@/app/components/ui/utils";
import { useEditorSettings } from "@/app/hooks/editorSettings.hooks";
import type { SourceLocation } from "@/app/lib/execution/types";
import { canFormat, editorLanguage } from "@/app/lib/exercise";
import type { FormatFailure } from "@/app/lib/pythonFormatter";
import { EditorToolbar } from "./EditorToolbar";
import type { FileAction } from "./FileActionDialogs";
import { FileActionsMenu } from "./FileActionsMenu";
import { FileTabs } from "./FileTabs";

const modelPath = (exerciseId: string, filePath: string) =>
  `file:///exercises/${exerciseId}/${filePath}`;

const FORMAT_FAILURE: Record<FormatFailure, string> = {
  syntax: "Fix any syntax errors in this file, then format it again.",
  load: "The formatter didn't load. Check your connection, then try again.",
};

interface WorkspaceEditorProps {
  exerciseId: string;
  languages: IExerciseLanguage[];
  language?: IExerciseLanguage;
  onLanguageChange: (languageId: string) => void;
  files: IExerciseFile[];
  activeFile?: IExerciseFile;
  drafts: Record<string, string>;
  onSelect: (path: string) => void;
  onChange: (code: string) => void;
  onFileAction: (action: FileAction) => void;
  /** A place to show, such as an error's line; a new object reveals it again. */
  reveal?: SourceLocation | null;
  className?: string;
}

export function WorkspaceEditor({
  exerciseId,
  languages,
  language,
  onLanguageChange,
  files,
  activeFile,
  drafts,
  onSelect,
  onChange,
  onFileAction,
  reveal,
  className,
}: WorkspaceEditorProps) {
  const editor = useRef<CodeEditorHandle>(null);
  const [settings, updateSettings] = useEditorSettings();
  const activeLanguage = activeFile && editorLanguage(activeFile, language);
  const [formatFailure, setFormatFailure] = useState<{
    path: string;
    reason: FormatFailure;
  } | null>(null);

  const activePath = activeFile?.filePath;
  // After the editor has switched to the file: child effects run first.
  useEffect(() => {
    if (reveal && reveal.file === activePath) {
      editor.current?.revealPosition(reveal.line, reveal.column);
    }
  }, [reveal, activePath]);

  const format = async () => {
    setFormatFailure(null);
    await editor.current?.format();
    editor.current?.focus();
  };

  return (
    <div className={cn("flex-col", className)}>
      <div className="flex shrink-0 items-center border-b">
        {activeFile ? (
          <FileTabs
            files={files}
            activePath={activeFile.filePath}
            onSelect={onSelect}
          />
        ) : (
          <div className="flex-1" />
        )}
        <EditorToolbar
          languages={languages}
          language={language}
          onLanguageChange={onLanguageChange}
          canFormat={
            !!activeLanguage &&
            !activeFile.isReadOnly &&
            canFormat(activeLanguage)
          }
          onFormat={() => void format()}
          settings={settings}
          onSettingsChange={updateSettings}
        />
        <FileActionsMenu
          fileCount={files.length}
          activeFile={activeFile}
          onAction={onFileAction}
        />
      </div>

      {formatFailure && formatFailure.path === activeFile?.filePath && (
        <Alert
          variant="warning"
          title="This file couldn't be formatted"
          onDismiss={() => setFormatFailure(null)}
          className="m-2 shrink-0 py-2.5"
        >
          {FORMAT_FAILURE[formatFailure.reason]}
        </Alert>
      )}

      {activeFile && activeLanguage ? (
        <div className="relative min-h-0 flex-1">
          <CodeEditor
            ref={editor}
            path={modelPath(exerciseId, activeFile.filePath)}
            language={activeLanguage}
            value={drafts[activeFile.filePath]}
            onChange={onChange}
            readOnly={activeFile.isReadOnly}
            fontSize={settings.fontSize}
            wordWrap={settings.wordWrap}
            onFormatFailure={(reason) =>
              setFormatFailure({ path: activeFile.filePath, reason })
            }
            siblingFiles={files.map((file) => ({
              path: modelPath(exerciseId, file.filePath),
              language: editorLanguage(file, language),
              value: drafts[file.filePath],
            }))}
            aria-label={`Editor for ${activeFile.filePath}`}
            height="100%"
            className="absolute inset-0 rounded-none border-0"
          />
        </div>
      ) : (
        <EmptyState
          title="No starter files"
          description="This exercise has no files to edit in this language yet."
          className="m-6"
        />
      )}
    </div>
  );
}
