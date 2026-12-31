import { FilePlus } from "lucide-react";
import { Button } from "@/app/components/ui/button";
import { Typography } from "@/app/components/ui/typography";
import { cn } from "@/app/components/ui/utils";
import { fileTree, MAX_WORKSPACE_FILES } from "@/app/lib/workspaceFiles";
import type { FileAction } from "./FileActionDialogs";
import { FileTree } from "./FileTree";

interface FileExplorerProps {
  files: IExerciseFile[];
  activePath?: string;
  onOpen: (path: string) => void;
  onAction: (action: FileAction) => void;
  className?: string;
}

export function FileExplorer({
  files,
  activePath,
  onOpen,
  onAction,
  className,
}: FileExplorerProps) {
  const full = files.length >= MAX_WORKSPACE_FILES;

  return (
    <nav
      aria-label="Files"
      className={cn("flex-col overflow-y-auto bg-muted/30 py-2", className)}
    >
      <div className="flex items-center justify-between pr-2 pb-1 pl-4">
        <Typography variant="overline">Files</Typography>
        <Button
          variant="ghost"
          size="icon"
          className="size-7"
          aria-label="New file"
          title={
            full
              ? `A submission can hold up to ${MAX_WORKSPACE_FILES} files`
              : "New file"
          }
          disabled={full}
          onClick={() => onAction({ kind: "create" })}
        >
          <FilePlus className="size-3.5" />
        </Button>
      </div>
      <FileTree
        nodes={fileTree(files)}
        activePath={activePath}
        onOpen={onOpen}
        onAction={onAction}
      />
    </nav>
  );
}
