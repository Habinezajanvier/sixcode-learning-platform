import { FileCode2 } from "lucide-react";
import { Badge } from "@/app/components/ui/badge";

interface StarterFileListProps {
  files: IExerciseFile[];
  entryPath?: string;
  onOpen: (path: string) => void;
}

export function StarterFileList({
  files,
  entryPath,
  onOpen,
}: StarterFileListProps) {
  return (
    <ul className="space-y-1.5">
      {files.map((file) => (
        <li key={file.filePath} className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onOpen(file.filePath)}
            className="inline-flex items-center gap-1.5 rounded font-mono text-sm text-brand underline-offset-4 hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            <FileCode2 className="size-4" aria-hidden />
            {file.filePath}
          </button>
          {file.filePath === entryPath && (
            <Badge variant="secondary">Entry point</Badge>
          )}
          {file.isRequired && <Badge variant="outline">Required</Badge>}
          {file.isReadOnly && <Badge variant="outline">Read-only</Badge>}
        </li>
      ))}
    </ul>
  );
}
