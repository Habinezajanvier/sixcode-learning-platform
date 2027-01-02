import { useState } from "react";
import { useNavigate } from "react-router";
import { ExerciseForm } from "@/app/components/forms/content/ExerciseForm";
import { ConfirmDialog } from "@/app/components/ui/confirm-dialog";
import { StatusBadge } from "@/app/components/ui/status-badge";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/app/components/ui/tabs";
import {
  useDeleteContent,
  useModuleLessons,
  useUpdateContent,
} from "@/app/hooks/content.hooks";
import { useExerciseReturn } from "@/app/hooks/exerciseReturn.hooks";
import { useCourse, useModule } from "@/app/hooks/learning.hooks";
import { useNotification } from "@/app/context/notificationContext";
import { publicationStatus } from "@/app/lib/content";
import { exerciseBody } from "@/app/lib/exerciseForm";
import { learnPaths } from "@/app/lib/learning";
import { ContentHeader } from "../ContentHeader";
import { DeleteContentButton } from "../DeleteContentButton";
import { PublicationActions } from "../PublicationActions";
import { ExerciseFiles } from "./ExerciseFiles";
import { ExerciseGrading } from "./ExerciseGrading";
import { ExerciseLanguages } from "./ExerciseLanguages";
import { ExerciseReadiness } from "./ExerciseReadiness";

/** Edits an exercise: its details, languages, starter files and grading. */
export function ExerciseEditor({ exercise }: { exercise: IManagedExercise }) {
  const module = useModule(exercise.moduleId);
  const course = useCourse(module.data?.courseId);
  const lessons = useModuleLessons(exercise.moduleId);
  const update = useUpdateContent("exercises");
  const publish = useUpdateContent("exercises");
  const remove = useDeleteContent("exercises");
  const { notify } = useNotification();
  const navigate = useNavigate();
  const [discarding, setDiscarding] = useState(false);
  const courseUrl = module.data
    ? learnPaths.manageCourse(module.data.courseId)
    : learnPaths.manage();
  const leaveTo = useExerciseReturn(courseUrl).url;

  return (
    <div className="space-y-6">
      <ContentHeader
        crumbs={[
          { label: "Exercises", to: learnPaths.manageExercises() },
          { label: course.data?.title ?? "Course", to: courseUrl },
          { label: exercise.title },
        ]}
        title={exercise.title}
        description={module.data && `In ${module.data.title}`}
        badges={<StatusBadge {...publicationStatus(exercise.status)} />}
        learnerUrl={
          exercise.visibility === "public"
            ? learnPaths.exercise(exercise.id)
            : undefined
        }
        actions={
          <>
            <PublicationActions
              status={exercise.status}
              pending={
                publish.isPending
                  ? (publish.variables.body.status ?? null)
                  : null
              }
              onChange={(status) =>
                publish.mutate({ id: exercise.id, body: { status } })
              }
            />
            <DeleteContentButton
              name={exercise.title}
              title={`Delete ${exercise.title}?`}
              consequence="Learners' progress on it is deleted too. An exercise with submissions, or used in a contest, can't be deleted: archive it instead."
              onConfirm={() =>
                remove.mutateAsync(exercise.id).then(() => navigate(leaveTo))
              }
            />
          </>
        }
      />
      <ExerciseReadiness exercise={exercise} />
      <Tabs defaultValue="details">
        <TabsList aria-label="Exercise settings">
          <TabsTrigger value="details">Details</TabsTrigger>
          <TabsTrigger value="languages">Languages</TabsTrigger>
          <TabsTrigger value="files">Starter files</TabsTrigger>
          <TabsTrigger value="grading">Grading</TabsTrigger>
        </TabsList>
        <TabsContent value="details" className="pt-4">
          <ExerciseForm
            exercise={exercise}
            lessons={lessons.data ?? []}
            submitLabel="Save changes"
            isPending={update.isPending}
            onCancel={(dirty) =>
              dirty ? setDiscarding(true) : navigate(leaveTo)
            }
            onSubmit={(values) =>
              update.mutate(
                // The header owns the status; keep the one saved.
                {
                  id: exercise.id,
                  body: { ...exerciseBody(values), status: exercise.status },
                },
                { onSuccess: () => notify("Exercise saved", "success") },
              )
            }
          />
        </TabsContent>
        <TabsContent value="languages" className="pt-4">
          <ExerciseLanguages exercise={exercise} />
        </TabsContent>
        <TabsContent value="files" className="pt-4">
          <ExerciseFiles exercise={exercise} />
        </TabsContent>
        <TabsContent value="grading" className="pt-4">
          <ExerciseGrading exercise={exercise} />
        </TabsContent>
      </Tabs>
      <ConfirmDialog
        open={discarding}
        onOpenChange={setDiscarding}
        title="Discard your changes?"
        description="What you changed in the details since the last save is lost."
        confirmLabel="Discard changes"
        cancelLabel="Keep editing"
        variant="destructive"
        onConfirm={() => navigate(leaveTo)}
      />
    </div>
  );
}
