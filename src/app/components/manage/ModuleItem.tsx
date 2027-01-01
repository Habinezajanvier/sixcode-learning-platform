import { useState } from "react";
import { Pencil } from "lucide-react";
import { ModuleForm } from "@/app/components/forms/content/ModuleForm";
import { Button } from "@/app/components/ui/button";
import { Typography } from "@/app/components/ui/typography";
import { useDeleteContent, useUpdateContent } from "@/app/hooks/content.hooks";
import { ContentFormDialog } from "./ContentFormDialog";
import { DeleteContentButton } from "./DeleteContentButton";
import { ModuleExercises } from "./ModuleExercises";
import { ModuleLessons } from "./ModuleLessons";

/** One module of a course: its details, its actions and its lessons. */
export function ModuleItem({ module }: { module: IModule }) {
  const [editing, setEditing] = useState(false);
  const update = useUpdateContent("modules");
  const remove = useDeleteContent("modules");

  return (
    <div className="space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <Typography variant="label" as="h3">
            {module.title}
          </Typography>
          {module.description && (
            <Typography variant="small" className="text-muted-foreground">
              {module.description}
            </Typography>
          )}
        </div>
        <div className="flex shrink-0">
          <Button
            variant="ghost"
            size="icon"
            aria-label={`Edit ${module.title}`}
            onClick={() => setEditing(true)}
          >
            <Pencil aria-hidden />
          </Button>
          <DeleteContentButton
            iconOnly
            name={module.title}
            title={`Delete ${module.title}?`}
            consequence="Its lessons and exercises are deleted with it, along with learners' progress on them."
            onConfirm={() => remove.mutateAsync(module.id)}
          />
        </div>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <section className="space-y-2">
          <Typography variant="overline" as="h4">
            Lessons
          </Typography>
          <ModuleLessons module={module} />
        </section>
        <section className="space-y-2">
          <Typography variant="overline" as="h4">
            Exercises
          </Typography>
          <ModuleExercises module={module} />
        </section>
      </div>
      <ContentFormDialog
        open={editing}
        onOpenChange={setEditing}
        title="Edit module"
      >
        <ModuleForm
          module={module}
          submitLabel="Save changes"
          isPending={update.isPending}
          onCancel={() => setEditing(false)}
          onSubmit={(values) =>
            update.mutate(
              { id: module.id, body: values },
              { onSuccess: () => setEditing(false) },
            )
          }
        />
      </ContentFormDialog>
    </div>
  );
}
