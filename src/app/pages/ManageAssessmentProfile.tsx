import { useState } from "react";
import { useNavigate, useParams } from "react-router";
import { ContentHeader } from "@/app/components/manage/ContentHeader";
import { DeleteContentButton } from "@/app/components/manage/DeleteContentButton";
import { AssessmentProfileDialog } from "@/app/components/profiles/AssessmentProfileDialog";
import { AssessmentRulesList } from "@/app/components/profiles/AssessmentRulesList";
import { AssessmentVersions } from "@/app/components/profiles/AssessmentVersions";
import { TestCaseList } from "@/app/components/profiles/tests/TestCaseList";
import { Alert } from "@/app/components/ui/alert";
import { Button } from "@/app/components/ui/button";
import { Card } from "@/app/components/ui/card";
import { ErrorState } from "@/app/components/ui/error-state";
import { PageSkeleton } from "@/app/components/ui/page-skeleton";
import { Section } from "@/app/components/ui/section";
import { Typography } from "@/app/components/ui/typography";
import {
  useAssessmentProfile,
  useAssessmentProfileMutations,
} from "@/app/hooks/profiles.hooks";
import { isUuid, notFound } from "@/app/lib/ids";
import { learnPaths } from "@/app/lib/learning";

export function ManageAssessmentProfile() {
  const { profileId } = useParams();
  const profile = useAssessmentProfile(profileId);
  const { update, remove } = useAssessmentProfileMutations();
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);

  const error = isUuid(profileId) ? profile.error : notFound("Profile");
  if (error) {
    return (
      <ErrorState
        error={error}
        entity="assessment profile"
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
          { label: "Assessment profiles", to: learnPaths.assessmentProfiles() },
          { label: data.name },
        ]}
        title={data.name}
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
              consequence="Its test cases are deleted with it. A profile that exercises use, or that has graded submissions, is kept instead."
              onConfirm={() =>
                remove
                  .mutateAsync(data.id)
                  .then(() => navigate(learnPaths.assessmentProfiles()))
              }
            />
          </>
        }
      />
      <Alert variant="info">
        Changes apply to every exercise graded by this profile, from their next
        submission, unless an exercise overrides them. Maximum marks are set on
        each exercise.
      </Alert>
      <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
        <Card className="space-y-3 p-5">
          <Typography variant="h3" as="h2">
            Rules
          </Typography>
          <AssessmentRulesList
            rules={data}
            extra={[["Most enabled tests", String(data.maxTestCases)]]}
          />
        </Card>
        <Card className="space-y-3 p-5">
          <Typography variant="h3" as="h2">
            Versions
          </Typography>
          <AssessmentVersions profileId={data.id} />
        </Card>
      </div>
      <Section
        title="Test cases"
        description="They run in this order, for every exercise graded by this profile."
      >
        <TestCaseList profile={data} />
      </Section>
      <AssessmentProfileDialog
        open={editing}
        onOpenChange={setEditing}
        profile={data}
        isPending={update.isPending}
        onSave={(body) => update.mutateAsync({ id: data.id, body })}
      />
    </div>
  );
}
