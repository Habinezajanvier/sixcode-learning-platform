import { FilePlus, Files, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/app/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/app/components/ui/dropdown-menu";
import { fileLockReason, MAX_WORKSPACE_FILES } from "@/app/lib/workspaceFiles";
import type { FileAction } from "./FileActionDialogs";

interface FileActionsMenuProps {
  fileCount: number;
  activeFile?: IExerciseFile;
  onAction: (action: FileAction) => void;
}

export function FileActionsMenu({
  fileCount,
  activeFile,
  onAction,
}: FileActionsMenuProps) {
  const full = fileCount >= MAX_WORKSPACE_FILES;
  const locked = activeFile && fileLockReason(activeFile);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="size-8"
          aria-label="File actions"
          title="File actions"
        >
          <Files />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuItem
          disabled={full}
          onSelect={() => onAction({ kind: "create" })}
        >
          <FilePlus />
          New file…
        </DropdownMenuItem>
        {activeFile && (
          <>
            <DropdownMenuItem
              disabled={!!locked}
              onSelect={() => onAction({ kind: "rename", file: activeFile })}
            >
              <Pencil />
              Rename {activeFile.filePath}…
            </DropdownMenuItem>
            <DropdownMenuItem
              variant="destructive"
              disabled={!!locked}
              onSelect={() => onAction({ kind: "delete", file: activeFile })}
            >
              <Trash2 />
              Delete {activeFile.filePath}…
            </DropdownMenuItem>
          </>
        )}
        {(locked || full) && (
          <DropdownMenuLabel className="text-xs font-normal text-muted-foreground">
            {full
              ? `A submission can hold up to ${MAX_WORKSPACE_FILES} files.`
              : `${locked} It can't be renamed or deleted.`}
          </DropdownMenuLabel>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
