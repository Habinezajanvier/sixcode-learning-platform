import { FileCode2, Lock } from "lucide-react";
import { Typography } from "@/app/components/ui/typography";
import { cn } from "@/app/components/ui/utils";

interface FileExplorerProps {
  files: IExerciseFile[];
  activePath?: string;
  onOpen: (path: string) => void;
  className?: string;
}

export function FileExplorer({
  files,
  activePath,
  onOpen,
  className,
}: FileExplorerProps) {
  return (
    <nav
      aria-label="Files"
      className={cn("flex-col overflow-y-auto bg-muted/30 py-3", className)}
    >
      <Typography variant="overline" className="px-4 pb-2">
        Files
      </Typography>
      <ul>
        {files.map((file) => (
          <li key={file.id}>
            <button
              type="button"
              aria-current={file.filePath === activePath ? "true" : undefined}
              onClick={() => onOpen(file.filePath)}
              className="flex w-full cursor-pointer items-center gap-2 px-4 py-1.5 text-left font-mono text-xs text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:ring-inset aria-[current]:bg-muted aria-[current]:text-foreground"
            >
              <FileCode2 className="size-3.5 shrink-0" aria-hidden />
              <span className="min-w-0 flex-1 truncate">{file.filePath}</span>
              {file.isReadOnly && (
                <Lock className="size-3 shrink-0" aria-label="Read-only" />
              )}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}
