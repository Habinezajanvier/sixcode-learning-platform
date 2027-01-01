import { useState } from "react";
import { Pencil } from "lucide-react";
import { useNavigate, useParams } from "react-router";
import { CourseForm } from "@/app/components/forms/content/CourseForm";
import { ContentFormDialog } from "@/app/components/manage/ContentFormDialog";
import { ContentHeader } from "@/app/components/manage/ContentHeader";
import { CourseModules } from "@/app/components/manage/CourseModules";
import { DeleteContentButton } from "@/app/components/manage/DeleteContentButton";
import { PublicationActions } from "@/app/components/manage/PublicationActions";
import { Button } from "@/app/components/ui/button";
import { ErrorState } from "@/app/components/ui/error-state";
import { PageSkeleton } from "@/app/components/ui/page-skeleton";
import { Section } from "@/app/components/ui/section";
import { StatusBadge } from "@/app/components/ui/status-badge";
import { useDeleteContent, useUpdateContent } from "@/app/hooks/content.hooks";
import { useCourse, useLearningPath } from "@/app/hooks/learning.hooks";
import { publicationStatus } from "@/app/lib/content";
import { isUuid, notFound } from "@/app/lib/ids";
import { learnPaths } from "@/app/lib/learning";

export function ManageCourse() {
  const { courseId } = useParams();
  const course = useCourse(courseId);
  const path = useLearningPath(course.data?.learningPathId);
  const update = useUpdateContent("courses");
  const publish = useUpdateContent("courses");
  const remove = useDeleteContent("courses");
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);

  const error = isUuid(courseId) ? course.error : notFound("Course");
  if (error) {
    return (
      <ErrorState
        error={error}
        entity="course"
        onRetry={() => void course.refetch()}
      />
    );
  }
  if (!course.data) return <PageSkeleton />;
  const data = course.data;
  const pathUrl = learnPaths.managePath(data.learningPathId);

  return (
    <div className="space-y-10">
      <ContentHeader
        crumbs={[
          { label: "Manage content", to: learnPaths.manage() },
          { label: path.data?.title ?? "Learning path", to: pathUrl },
          { label: data.title },
        ]}
        title={data.title}
        description={data.description}
        badges={<StatusBadge {...publicationStatus(data.status)} />}
        learnerUrl={learnPaths.course(data.id)}
        actions={
          <>
            <PublicationActions
              status={data.status}
              pending={
                publish.isPending
                  ? (publish.variables.body.status ?? null)
                  : null
              }
              onChange={(status) =>
                publish.mutate({ id: data.id, body: { status } })
              }
            />
            <Button
              variant="neutral"
              size="sm"
              onClick={() => setEditing(true)}
            >
              <Pencil aria-hidden />
              Edit
            </Button>
            <DeleteContentButton
              name={data.title}
              title={`Delete ${data.title}?`}
              consequence="Its modules, lessons and exercises are deleted with it, along with learners' progress on them."
              onConfirm={() =>
                remove.mutateAsync(data.id).then(() => navigate(pathUrl))
              }
            />
          </>
        }
      />
      <Section title="Modules and lessons">
        <CourseModules course={data} />
      </Section>
      <ContentFormDialog
        open={editing}
        onOpenChange={setEditing}
        title="Edit course"
      >
        <CourseForm
          course={data}
          submitLabel="Save changes"
          isPending={update.isPending}
          onCancel={() => setEditing(false)}
          onSubmit={(values) =>
            update.mutate(
              { id: data.id, body: values },
              { onSuccess: () => setEditing(false) },
            )
          }
        />
      </ContentFormDialog>
    </div>
  );
}
