import { Pencil } from "lucide-react";
import { Badge } from "@/app/components/ui/badge";
import { Button } from "@/app/components/ui/button";
import { Typography } from "@/app/components/ui/typography";
import { DeleteContentButton } from "../DeleteContentButton";

interface ExerciseFileListProps {
  files: IExerciseFile[];
  emptyText: string;
  onEdit: (file: IExerciseFile) => void;
  onDelete: (file: IExerciseFile) => Promise<unknown>;
}

/** Starter files by path, with the rules each carries for learners. */
export function ExerciseFileList({
  files,
  emptyText,
  onEdit,
  onDelete,
}: ExerciseFileListProps) {
  if (!files.length) {
    return (
      <Typography variant="small" className="py-3 text-muted-foreground">
        {emptyText}
      </Typography>
    );
  }
  const sorted = [...files].sort((a, b) =>
    a.filePath.localeCompare(b.filePath),
  );
  return (
    <ul aria-label="Starter files" className="divide-y rounded-xl border">
      {sorted.map((file) => (
        <li
          key={file.id}
          aria-label={file.filePath}
          className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 sm:px-4"
        >
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <span className="truncate font-mono text-sm">{file.filePath}</span>
            {file.isEntryPoint && <Badge variant="ink">Entry point</Badge>}
            {file.isRequired && <Badge variant="outline">Required</Badge>}
            {file.isReadOnly && <Badge variant="outline">Read-only</Badge>}
          </div>
          <div className="flex shrink-0">
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Edit ${file.filePath}`}
              onClick={() => onEdit(file)}
            >
              <Pencil aria-hidden />
            </Button>
            <DeleteContentButton
              iconOnly
              name={file.filePath}
              title={`Delete ${file.filePath}?`}
              consequence="Learners no longer get it as a starter file."
              onConfirm={() => onDelete(file)}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
