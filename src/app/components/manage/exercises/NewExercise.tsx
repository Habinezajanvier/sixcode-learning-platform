import { useState } from "react";
import { useNavigate } from "react-router";
import { ExerciseForm } from "@/app/components/forms/content/ExerciseForm";
import { ConfirmDialog } from "@/app/components/ui/confirm-dialog";
import { ErrorState } from "@/app/components/ui/error-state";
import { PageSkeleton } from "@/app/components/ui/page-skeleton";
import {
  useCreateContent,
  useModuleExercises,
  useModuleLessons,
} from "@/app/hooks/content.hooks";
import { useExerciseReturn } from "@/app/hooks/exerciseReturn.hooks";
import { useCourse, useModule } from "@/app/hooks/learning.hooks";
import { exerciseBody } from "@/app/lib/exerciseForm";
import { learnPaths } from "@/app/lib/learning";
import { ContentHeader } from "../ContentHeader";

/** Writes a new exercise's details; languages, files and grading follow in its editor. */
export function NewExercise({ moduleId }: { moduleId: string }) {
  const module = useModule(moduleId);
  const course = useCourse(module.data?.courseId);
  const lessons = useModuleLessons(moduleId);
  const siblings = useModuleExercises(moduleId);
  const create = useCreateContent("exercises");
  const navigate = useNavigate();
  const [discarding, setDiscarding] = useState(false);
  const courseUrl = module.data
    ? learnPaths.manageCourse(module.data.courseId)
    : learnPaths.manage();
  const leaveTo = useExerciseReturn(courseUrl);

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
  const back = () => navigate(leaveTo.url);

  return (
    <div className="space-y-8">
      <ContentHeader
        crumbs={[
          { label: "Exercises", to: learnPaths.manageExercises() },
          { label: course.data?.title ?? "Course", to: courseUrl },
          { label: "New exercise" },
        ]}
        title="New exercise"
        description={`In ${module.data.title}. Add its languages, starter files and grading once it's created.`}
        actions={null}
      />
      <ExerciseForm
        lessons={lessons.data ?? []}
        submitLabel="Create exercise"
        isPending={create.isPending}
        onCancel={(dirty) => (dirty ? setDiscarding(true) : back())}
        onSubmit={(values) =>
          create.mutate(
            {
              ...exerciseBody(values),
              moduleId,
              position: siblings.data?.length ?? 0,
            },
            {
              onSuccess: (res) =>
                navigate(learnPaths.manageExercise(res.data.id), {
                  replace: true,
                  state: leaveTo.state,
                }),
            },
          )
        }
      />
      <ConfirmDialog
        open={discarding}
        onOpenChange={setDiscarding}
        title="Discard this exercise?"
        description="What you wrote is lost."
        confirmLabel="Discard"
        cancelLabel="Keep editing"
        variant="destructive"
        onConfirm={back}
      />
    </div>
  );
}
