import { CodeEditor } from "@/app/components/ui/code-editor";
import { EmptyState } from "@/app/components/ui/empty-state";
import { cn } from "@/app/components/ui/utils";
import { editorLanguage } from "@/app/lib/exercise";
import { FileTabs } from "./FileTabs";

const modelPath = (exerciseId: string, filePath: string) =>
  `file:///exercises/${exerciseId}/${filePath}`;

interface WorkspaceEditorProps {
  exerciseId: string;
  language?: IExerciseLanguage;
  files: IExerciseFile[];
  activeFile?: IExerciseFile;
  drafts: Record<string, string>;
  onSelect: (path: string) => void;
  onChange: (code: string) => void;
  className?: string;
}

export function WorkspaceEditor({
  exerciseId,
  language,
  files,
  activeFile,
  drafts,
  onSelect,
  onChange,
  className,
}: WorkspaceEditorProps) {
  if (!activeFile) {
    return (
      <div className={cn("flex-col", className)}>
        <EmptyState
          title="No starter files"
          description="This exercise has no files to edit yet."
          className="m-6"
        />
      </div>
    );
  }

  return (
    <div className={cn("flex-col", className)}>
      <FileTabs
        files={files}
        activePath={activeFile.filePath}
        onSelect={onSelect}
      />
      <div className="relative min-h-0 flex-1">
        <CodeEditor
          path={modelPath(exerciseId, activeFile.filePath)}
          language={editorLanguage(activeFile, language)}
          value={drafts[activeFile.filePath]}
          onChange={onChange}
          readOnly={activeFile.isReadOnly}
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
    </div>
  );
}
