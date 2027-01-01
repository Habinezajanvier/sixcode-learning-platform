import { Typography } from "@/app/components/ui/typography";
import { useLatestAssessmentVersion } from "@/app/hooks/exerciseAuthoring.hooks";
import { formatDateTime } from "@/app/lib/format";

/** The profile's newest recorded version: submissions are assessed against a version. */
export function AssessmentVersion({ profileId }: { profileId: string }) {
  const version = useLatestAssessmentVersion(profileId);
  if (version.isPending || version.isError) return null;
  return (
    <Typography variant="small" className="text-muted-foreground">
      {version.data
        ? `Version ${version.data.version}, recorded ${formatDateTime(version.data.createdAt)}`
        : "No version recorded yet."}
    </Typography>
  );
}
