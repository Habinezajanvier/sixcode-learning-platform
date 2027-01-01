import { useState } from "react";
import { useNavigate, useParams } from "react-router";
import { DeleteContentButton } from "@/app/components/manage/DeleteContentButton";
import { ContentHeader } from "@/app/components/manage/ContentHeader";
import { ExecutionProfileDetails } from "@/app/components/profiles/ExecutionProfileDetails";
import { ExecutionProfileDialog } from "@/app/components/profiles/ExecutionProfileDialog";
import { Alert } from "@/app/components/ui/alert";
import { Badge } from "@/app/components/ui/badge";
import { Button } from "@/app/components/ui/button";
import { ErrorState } from "@/app/components/ui/error-state";
import { PageSkeleton } from "@/app/components/ui/page-skeleton";
import {
  useExecutionProfile,
  useExecutionProfileMutations,
} from "@/app/hooks/profiles.hooks";
import { runtimeLabel } from "@/app/lib/executionProfile";
import { isUuid, notFound } from "@/app/lib/ids";
import { learnPaths } from "@/app/lib/learning";

export function ManageExecutionProfile() {
  const { profileId } = useParams();
  const profile = useExecutionProfile(profileId);
  const { update, remove } = useExecutionProfileMutations();
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);

  const error = isUuid(profileId) ? profile.error : notFound("Profile");
  if (error) {
    return (
      <ErrorState
        error={error}
        entity="execution profile"
        onRetry={() => void profile.refetch()}
      />
    );
  }
  if (!profile.data) return <PageSkeleton />;
  const data = profile.data;

  return (
    <div className="space-y-6">
      <ContentHeader
        crumbs={[
          { label: "Execution profiles", to: learnPaths.executionProfiles() },
          { label: data.name },
        ]}
        title={data.name}
        badges={
          <Badge variant="outline">{runtimeLabel(data.runtimeType)}</Badge>
        }
        actions={
          <>
            <Button
              variant="neutral"
              size="sm"
              onClick={() => setEditing(true)}
            >
              Edit
            </Button>
            <DeleteContentButton
              name={data.name}
              title={`Delete ${data.name}?`}
              consequence="A profile that exercises use as a language can't be deleted: remove it from them first."
              onConfirm={() =>
                remove
                  .mutateAsync(data.id)
                  .then(() => navigate(learnPaths.executionProfiles()))
              }
            />
          </>
        }
      />
      <Alert variant="info">
        Changes apply to every exercise using this profile, from their next run.
        Exercises can set their own time and memory limits.
      </Alert>
      <ExecutionProfileDetails profile={data} />
      <ExecutionProfileDialog
        open={editing}
        onOpenChange={setEditing}
        profile={data}
        isPending={update.isPending}
        onSave={(body) => update.mutateAsync({ id: data.id, body })}
      />
    </div>
  );
}
