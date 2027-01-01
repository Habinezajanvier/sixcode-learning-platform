import { useState } from "react";
import { Plus } from "lucide-react";
import { ModuleForm } from "@/app/components/forms/content/ModuleForm";
import { Button } from "@/app/components/ui/button";
import { EmptyState } from "@/app/components/ui/empty-state";
import { useCreateContent, useReorderContent } from "@/app/hooks/content.hooks";
import { ContentFormDialog } from "./ContentFormDialog";
import { ModuleItem } from "./ModuleItem";
import { OrderedList } from "./OrderedList";

/** A course's modules in order, each with its lessons, and the way to add another. */
export function CourseModules({ course }: { course: ICourseDetail }) {
  const [adding, setAdding] = useState(false);
  const create = useCreateContent("modules");
  const reorder = useReorderContent("modules");
  const modules = course.modules;

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button variant="neutral" size="sm" onClick={() => setAdding(true)}>
          <Plus aria-hidden />
          New module
        </Button>
      </div>
      {modules.length === 0 ? (
        <EmptyState
          title="No modules yet"
          description="Modules group the course's lessons and exercises."
        />
      ) : (
        <OrderedList
          label="Modules"
          items={modules}
          itemName={(module) => module.title}
          isSaving={reorder.isPending}
          onReorder={(items) => reorder.mutate(items)}
          renderItem={(module) => <ModuleItem module={module} />}
        />
      )}
      <ContentFormDialog
        open={adding}
        onOpenChange={setAdding}
        title="New module"
        description={`Added at the end of ${course.title}.`}
      >
        <ModuleForm
          submitLabel="Create module"
          isPending={create.isPending}
          onCancel={() => setAdding(false)}
          onSubmit={(values) =>
            create.mutate(
              { ...values, courseId: course.id, position: modules.length },
              { onSuccess: () => setAdding(false) },
            )
          }
        />
      </ContentFormDialog>
    </div>
  );
}
