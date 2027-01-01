import { Skeleton } from "@/app/components/ui/skeleton";
import { Typography } from "@/app/components/ui/typography";
import { useAssessmentVersions } from "@/app/hooks/profiles.hooks";
import { formatDateTime } from "@/app/lib/format";

/** The snapshots submissions were graded against, newest first. */
export function AssessmentVersions({ profileId }: { profileId: string }) {
  const versions = useAssessmentVersions(profileId);
  if (versions.isPending) return <Skeleton className="h-16 rounded-xl" />;
  if (versions.isError) {
    return (
      <Typography variant="small">The versions couldn't be loaded.</Typography>
    );
  }
  if (!versions.data.length) {
    return (
      <Typography variant="small" className="text-muted-foreground">
        No version yet. The first is recorded when a submission is assessed.
      </Typography>
    );
  }
  return (
    <ol aria-label="Versions" className="divide-y rounded-xl border text-sm">
      {versions.data.map((v) => (
        <li key={v.id} className="flex justify-between gap-3 px-3 py-2">
          <span className="font-medium">Version {v.version}</span>
          <time dateTime={v.createdAt} className="text-muted-foreground">
            {formatDateTime(v.createdAt)}
          </time>
        </li>
      ))}
    </ol>
  );
}
