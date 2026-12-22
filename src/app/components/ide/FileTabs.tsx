import { FileCode2, Lock } from "lucide-react";
import { Button } from "@/app/components/ui/button";

interface FileTabsProps {
  files: IExerciseFile[];
  activeFile: string;
  onSelect: (name: string) => void;
}

export function FileTabs({ files, activeFile, onSelect }: FileTabsProps) {
  return (
    <div
      role="tablist"
      aria-label="Files"
      className="no-scrollbar flex shrink-0 gap-1 overflow-x-auto border-b px-2 py-1.5"
    >
      {files.map((file) => (
        <Button
          key={file.name}
          role="tab"
          aria-selected={file.name === activeFile}
          size="sm"
          variant={file.name === activeFile ? "secondary" : "ghost"}
          className="font-mono text-xs"
          onClick={() => onSelect(file.name)}
        >
          <FileCode2 />
          {file.name}
          {file.readOnly && (
            <Lock
              className="size-3 text-muted-foreground"
              aria-label="Read-only"
            />
          )}
        </Button>
      ))}
    </div>
  );
}
