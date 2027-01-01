import { useState } from "react";
import { Pencil } from "lucide-react";
import { useNavigate, useParams } from "react-router";
import { PathForm } from "@/app/components/forms/content/PathForm";
import { ContentFormDialog } from "@/app/components/manage/ContentFormDialog";
import { ContentHeader } from "@/app/components/manage/ContentHeader";
import { DeleteContentButton } from "@/app/components/manage/DeleteContentButton";
import { PathCourses } from "@/app/components/manage/PathCourses";
import { PublicationActions } from "@/app/components/manage/PublicationActions";
import { Badge } from "@/app/components/ui/badge";
import { Button } from "@/app/components/ui/button";
import { ErrorState } from "@/app/components/ui/error-state";
import { PageSkeleton } from "@/app/components/ui/page-skeleton";
import { Section } from "@/app/components/ui/section";
import { StatusBadge } from "@/app/components/ui/status-badge";
import {
  useDeleteContent,
  useManagedPath,
  useUpdateContent,
} from "@/app/hooks/content.hooks";
import { publicationStatus } from "@/app/lib/content";
import { isUuid, notFound } from "@/app/lib/ids";
import { learnPaths } from "@/app/lib/learning";

export function ManagePath() {
  const { pathId } = useParams();
  const path = useManagedPath(pathId);
  const update = useUpdateContent("paths");
  const publish = useUpdateContent("paths");
  const remove = useDeleteContent("paths");
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);

  const error = isUuid(pathId) ? path.error : notFound("Learning path");
  if (error) {
    return (
      <ErrorState
        error={error}
        entity="learning path"
        onRetry={() => void path.refetch()}
      />
    );
  }
  if (!path.data) return <PageSkeleton />;
  const data = path.data;

  return (
    <div className="space-y-10">
      <ContentHeader
        crumbs={[
          { label: "Manage content", to: learnPaths.manage() },
          { label: data.title },
        ]}
        title={data.title}
        description={data.description}
        badges={
          <>
            <StatusBadge {...publicationStatus(data.status)} />
            <Badge variant="outline" className="capitalize">
              {data.difficulty}
            </Badge>
          </>
        }
        learnerUrl={learnPaths.path(data.id)}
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
              consequence="Its courses, modules, lessons and exercises are deleted with it, along with learners' enrollments and progress."
              onConfirm={() =>
                remove
                  .mutateAsync(data.id)
                  .then(() => navigate(learnPaths.manage()))
              }
            />
          </>
        }
      />
      <Section title="Courses">
        <PathCourses path={data} />
      </Section>
      <ContentFormDialog
        open={editing}
        onOpenChange={setEditing}
        title="Edit learning path"
      >
        <PathForm
          path={data}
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
