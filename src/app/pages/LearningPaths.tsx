import { PageSkeleton } from "@/app/components/ui/page-skeleton";
import { LoadError } from "@/app/components/learning/LoadError";
import { PathCard } from "@/app/components/learning/PathCard";
import { Typography } from "@/app/components/ui/typography";
import { useLearningPaths } from "@/app/hooks/learning.hooks";

export function LearningPaths() {
  const { data: paths, error, isPending, refetch } = useLearningPaths();

  return (
    <div className="space-y-10">
      <div className="max-w-2xl space-y-3">
        <Typography variant="h1">Learning paths</Typography>
        <Typography variant="lead">
          Structured routes from your first line of code to job-ready skills.
          Each path is a sequence of courses, modules and hands-on exercises.
        </Typography>
      </div>

      {isPending ? (
        <PageSkeleton />
      ) : error ? (
        <LoadError error={error} entity="catalog" onRetry={refetch} />
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {paths.map((path) => (
            <PathCard key={path.id} path={path} />
          ))}
        </div>
      )}
    </div>
  );
}
