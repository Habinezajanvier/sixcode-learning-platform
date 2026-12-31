import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/app/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/app/components/ui/dialog";
import { Input } from "@/app/components/ui/input";
import { FormField } from "@/app/components/ui/label";
import { filePathSchema, type FilePathFormValues } from "@/app/lib/zod-schema";

interface FileNameDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  submitLabel: string;
  defaultPath?: string;
  /** The workspace's other paths, which the new path must not repeat. */
  existing: string[];
  onSubmit: (path: string) => void;
}

// Its own component so the form starts afresh each time the dialog opens.
function FileNameForm({
  submitLabel,
  defaultPath = "",
  existing,
  onSubmit,
}: Pick<
  FileNameDialogProps,
  "submitLabel" | "defaultPath" | "existing" | "onSubmit"
>) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FilePathFormValues>({
    resolver: zodResolver(filePathSchema(existing)),
    defaultValues: { path: defaultPath },
  });

  return (
    <form
      noValidate
      onSubmit={handleSubmit(({ path }) => onSubmit(path))}
      className="space-y-5"
    >
      <FormField
        id="file-path"
        label="File path"
        hint="Use / for folders, e.g. src/helpers.js"
        error={errors.path?.message}
      >
        <Input
          id="file-path"
          autoFocus
          autoComplete="off"
          spellCheck={false}
          className="font-mono"
          aria-invalid={!!errors.path}
          {...register("path")}
        />
      </FormField>
      <DialogFooter>
        <DialogClose asChild>
          <Button type="button" variant="neutral">
            Cancel
          </Button>
        </DialogClose>
        <Button type="submit">{submitLabel}</Button>
      </DialogFooter>
    </form>
  );
}

export function FileNameDialog({
  open,
  onOpenChange,
  title,
  ...form
}: FileNameDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>
            Files you add are saved with your work and sent when you submit.
          </DialogDescription>
        </DialogHeader>
        <FileNameForm {...form} />
      </DialogContent>
    </Dialog>
  );
}
