import { FileCode2, Lock } from "lucide-react";
import { Button } from "@/app/components/ui/button";

interface FileTabsProps {
  files: IExerciseFile[];
  activePath: string;
  onSelect: (path: string) => void;
}

export function FileTabs({ files, activePath, onSelect }: FileTabsProps) {
  return (
    <div
      role="tablist"
      aria-label="Files"
      className="no-scrollbar flex shrink-0 gap-1 overflow-x-auto border-b px-2 py-1.5"
    >
      {files.map((file) => (
        <Button
          key={file.id}
          role="tab"
          aria-selected={file.filePath === activePath}
          size="sm"
          variant={file.filePath === activePath ? "secondary" : "ghost"}
          className="font-mono text-xs"
          onClick={() => onSelect(file.filePath)}
        >
          <FileCode2 />
          {file.filePath}
          {file.isReadOnly && (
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
