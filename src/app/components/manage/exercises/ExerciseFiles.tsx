import { useState } from "react";
import { Plus } from "lucide-react";
import { ExerciseFileForm } from "@/app/components/forms/content/ExerciseFileForm";
import { Button } from "@/app/components/ui/button";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/app/components/ui/tabs";
import { useExerciseFileMutations } from "@/app/hooks/exerciseAuthoring.hooks";
import { fileBody } from "@/app/lib/exerciseForm";
import { byPosition } from "@/app/lib/reorder";
import { ContentFormDialog } from "../ContentFormDialog";
import { ExerciseFileList } from "./ExerciseFileList";

const SHARED = "shared";

/** The starter files, shared by every language or owned by one, as learners find them. */
export function ExerciseFiles({ exercise }: { exercise: IManagedExercise }) {
  const languages = byPosition(exercise.languages);
  const [tab, setTab] = useState(SHARED);
  const [editing, setEditing] = useState<IExerciseFile | "new" | null>(null);
  const { add, update, remove } = useExerciseFileMutations(exercise.id);
  const close = () => setEditing(null);
  const languageId = tab === SHARED ? "" : tab;
  const file = editing === "new" ? undefined : (editing ?? undefined);

  return (
    <div className="space-y-4">
      <Tabs value={tab} onValueChange={setTab}>
        <div className="flex items-center justify-between gap-4 border-b">
          <TabsList inBar aria-label="Files by language">
            <TabsTrigger value={SHARED}>Every language</TabsTrigger>
            {languages.map((l) => (
              <TabsTrigger key={l.id} value={l.id}>
                {l.executionProfile.name}
              </TabsTrigger>
            ))}
          </TabsList>
          <Button
            variant="neutral"
            size="sm"
            className="shrink-0"
            onClick={() => setEditing("new")}
          >
            <Plus aria-hidden />
            Add file
          </Button>
        </div>
        <TabsContent value={SHARED}>
          <ExerciseFileList
            files={exercise.files.filter((f) => f.exerciseLanguageId === null)}
            emptyText="No shared files. Files here are given to learners in every language."
            onEdit={setEditing}
            onDelete={(f) => remove.mutateAsync(f.id)}
          />
        </TabsContent>
        {languages.map((l) => (
          <TabsContent key={l.id} value={l.id}>
            <ExerciseFileList
              files={exercise.files.filter(
                (f) => f.exerciseLanguageId === l.id,
              )}
              emptyText={`No files only for ${l.executionProfile.name}. A file here replaces a shared file at the same path.`}
              onEdit={setEditing}
              onDelete={(f) => remove.mutateAsync(f.id)}
            />
          </TabsContent>
        ))}
      </Tabs>
      <ContentFormDialog
        wide
        open={editing !== null}
        onOpenChange={(open) => !open && close()}
        title={file ? `Edit ${file.filePath}` : "Add a starter file"}
      >
        <ExerciseFileForm
          exercise={exercise}
          file={file}
          languageId={languageId}
          isPending={add.isPending || update.isPending}
          onCancel={close}
          onSubmit={(values) => {
            const body = fileBody(values);
            if (file) {
              update.mutate({ id: file.id, body }, { onSuccess: close });
            } else {
              add.mutate(body, { onSuccess: close });
            }
          }}
        />
      </ContentFormDialog>
    </div>
  );
}
