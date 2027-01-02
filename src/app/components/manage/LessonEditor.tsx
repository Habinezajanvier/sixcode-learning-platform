import { useState } from "react";
import { useNavigate } from "react-router";
import { LessonForm } from "@/app/components/forms/content/LessonForm";
import { ConfirmDialog } from "@/app/components/ui/confirm-dialog";
import { ErrorState } from "@/app/components/ui/error-state";
import { PageSkeleton } from "@/app/components/ui/page-skeleton";
import { Separator } from "@/app/components/ui/separator";
import {
  useCreateContent,
  useDeleteContent,
  useModuleLessons,
  useUpdateContent,
} from "@/app/hooks/content.hooks";
import { useCourse, useModule } from "@/app/hooks/learning.hooks";
import { useNotification } from "@/app/context/notificationContext";
import { lessonBody } from "@/app/lib/lessonForm";
import { learnPaths } from "@/app/lib/learning";
import { ContentHeader } from "./ContentHeader";
import { DeleteContentButton } from "./DeleteContentButton";

interface LessonEditorProps {
  moduleId: string;
  /** Absent when writing a new lesson. */
  lesson?: ILesson;
}

export function LessonEditor({ moduleId, lesson }: LessonEditorProps) {
  const module = useModule(moduleId);
  const course = useCourse(module.data?.courseId);
  const siblings = useModuleLessons(lesson ? undefined : moduleId);
  const create = useCreateContent("lessons");
  const update = useUpdateContent("lessons");
  const remove = useDeleteContent("lessons");
  const { notify } = useNotification();
  const navigate = useNavigate();
  const [discarding, setDiscarding] = useState(false);

  if (module.error) {
    return (
      <ErrorState
        error={module.error}
        entity="module"
        onRetry={() => void module.refetch()}
      />
    );
  }
  if (!module.data) return <PageSkeleton />;
  const courseUrl = learnPaths.manageCourse(module.data.courseId);
  const back = () => navigate(courseUrl);

  return (
    <div className="space-y-8">
      <ContentHeader
        crumbs={[
          { label: "Manage content", to: learnPaths.manage() },
          { label: course.data?.title ?? "Course", to: courseUrl },
          { label: lesson?.title ?? "New lesson" },
        ]}
        title={lesson?.title ?? "New lesson"}
        description={`In ${module.data.title}`}
        learnerUrl={
          lesson
            ? learnPaths.lesson(module.data.courseId, lesson.id)
            : undefined
        }
        actions={
          lesson && (
            <DeleteContentButton
              name={lesson.title}
              title={`Delete ${lesson.title}?`}
              consequence="Learners' progress on it is deleted too."
              onConfirm={() => remove.mutateAsync(lesson.id).then(back)}
            />
          )
        }
      />
      <Separator />
      <LessonForm
        lesson={lesson}
        moduleId={moduleId}
        submitLabel={lesson ? "Save changes" : "Create lesson"}
        isPending={create.isPending || update.isPending}
        onCancel={(dirty) => (dirty ? setDiscarding(true) : back())}
        onSubmit={(values) => {
          const body = lessonBody(values, lesson);
          if (lesson) {
            update.mutate(
              { id: lesson.id, body },
              { onSuccess: () => notify("Lesson saved", "success") },
            );
          } else {
            create.mutate(
              { ...body, moduleId, position: siblings.data?.length ?? 0 },
              {
                onSuccess: (res) =>
                  navigate(learnPaths.manageLesson(res.data.id), {
                    replace: true,
                  }),
              },
            );
          }
        }}
      />
      <ConfirmDialog
        open={discarding}
        onOpenChange={setDiscarding}
        title="Discard your changes?"
        description="What you changed since the last save is lost."
        confirmLabel="Discard changes"
        cancelLabel="Keep editing"
        variant="destructive"
        onConfirm={back}
      />
    </div>
  );
}
