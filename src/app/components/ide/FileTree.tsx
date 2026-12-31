import { useState } from "react";
import {
  ChevronRight,
  FileCode2,
  Folder,
  Lock,
  Pencil,
  Trash2,
} from "lucide-react";
import { Button } from "@/app/components/ui/button";
import { cn } from "@/app/components/ui/utils";
import { fileLockReason, type FileTreeNode } from "@/app/lib/workspaceFiles";
import type { FileAction } from "./FileActionDialogs";

interface FileTreeProps {
  nodes: FileTreeNode[];
  activePath?: string;
  onOpen: (path: string) => void;
  onAction: (action: FileAction) => void;
  depth?: number;
}

const ROW =
  "flex w-full min-w-0 cursor-pointer items-center gap-2 py-1.5 pr-2 pl-[calc(1rem+var(--depth)*0.875rem)] text-left font-mono text-xs outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:ring-inset";

export function FileTree({
  nodes,
  activePath,
  onOpen,
  onAction,
  depth = 0,
}: FileTreeProps) {
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());
  const toggle = (path: string) =>
    setCollapsed((current) => {
      const next = new Set(current);
      if (!next.delete(path)) next.add(path);
      return next;
    });

  return (
    <ul style={{ "--depth": depth } as React.CSSProperties}>
      {nodes.map((node) => {
        if (node.kind === "folder") {
          const open = !collapsed.has(node.path);
          return (
            <li key={node.path}>
              <button
                type="button"
                aria-expanded={open}
                onClick={() => toggle(node.path)}
                className={cn(ROW, "text-muted-foreground hover:bg-muted")}
              >
                <ChevronRight
                  aria-hidden
                  className={cn("size-3.5 shrink-0", open && "rotate-90")}
                />
                <Folder aria-hidden className="size-3.5 shrink-0" />
                <span className="truncate">{node.name}</span>
              </button>
              {open && (
                <FileTree
                  nodes={node.children}
                  activePath={activePath}
                  onOpen={onOpen}
                  onAction={onAction}
                  depth={depth + 1}
                />
              )}
            </li>
          );
        }

        const { file } = node;
        const locked = fileLockReason(file);
        return (
          <li
            key={file.filePath}
            className="group flex items-center hover:bg-muted has-[[aria-current]]:bg-muted"
          >
            <button
              type="button"
              aria-current={file.filePath === activePath ? "true" : undefined}
              title={file.filePath}
              onClick={() => onOpen(file.filePath)}
              className={cn(
                ROW,
                "text-muted-foreground hover:text-foreground aria-[current]:text-foreground",
              )}
            >
              <FileCode2 aria-hidden className="size-3.5 shrink-0" />
              <span className="min-w-0 flex-1 truncate">{node.name}</span>
              {file.isReadOnly && (
                <Lock className="size-3 shrink-0" aria-label="Read-only" />
              )}
            </button>
            {!locked && (
              <span className="flex shrink-0 pr-1 opacity-0 group-focus-within:opacity-100 group-hover:opacity-100">
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-6"
                  aria-label={`Rename ${file.filePath}`}
                  onClick={() => onAction({ kind: "rename", file })}
                >
                  <Pencil className="size-3" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-6"
                  aria-label={`Delete ${file.filePath}`}
                  onClick={() => onAction({ kind: "delete", file })}
                >
                  <Trash2 className="size-3" />
                </Button>
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
}
