import { FileCode2, Lock } from "lucide-react";
import { tabListStyles, tabStyles } from "@/app/components/ui/tab-styles";
import { cn } from "@/app/components/ui/utils";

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
      className={cn(tabListStyles({ inBar: true }), "flex-1 px-2")}
    >
      {files.map((file) => (
        <button
          key={file.id}
          type="button"
          role="tab"
          aria-selected={file.filePath === activePath}
          className={cn(tabStyles(), "font-mono text-xs")}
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
        </button>
      ))}
    </div>
  );
}
