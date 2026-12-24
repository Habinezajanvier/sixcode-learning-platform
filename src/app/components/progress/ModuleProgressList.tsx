import { ErrorState } from "@/app/components/ui/error-state";
import { Progress } from "@/app/components/ui/progress";
import { Skeleton } from "@/app/components/ui/skeleton";
import { StatusBadge } from "@/app/components/ui/status-badge";
import { Typography } from "@/app/components/ui/typography";
import { useCourseProgress } from "@/app/hooks/progress.hooks";
import { pluralize } from "@/app/lib/learning";
import { progressStatus } from "@/app/lib/progress";

export function ModuleProgressList({ courseId }: { courseId: string }) {
  const { data, error, isPending, refetch } = useCourseProgress(courseId);

  if (isPending) return <Skeleton className="h-24 w-full rounded-lg" />;
  if (error) {
    return (
      <ErrorState
        error={error}
        entity="module progress"
        onRetry={refetch}
        className="py-6"
      />
    );
  }
  if (!data.modules.length) {
    return (
      <Typography variant="small" className="text-muted-foreground">
        This course has no modules yet.
      </Typography>
    );
  }

  return (
    <ol className="space-y-3">
      {data.modules.map((module, index) => (
        <li
          key={module.moduleId}
          className="grid gap-x-4 gap-y-1.5 sm:grid-cols-[minmax(0,1fr)_10rem_auto] sm:items-center"
        >
          <div className="min-w-0">
            <Typography variant="small" className="truncate font-medium">
              <span className="font-mono text-muted-foreground">
                {index + 1}.
              </span>{" "}
              {module.title}
            </Typography>
            <Typography variant="caption">
              {module.completedLessons}/
              {pluralize(module.totalLessons, "lesson")}
              {module.totalExercises > 0 &&
                ` · ${module.passedExercises}/${pluralize(module.totalExercises, "exercise")}`}
            </Typography>
          </div>
          <Progress
            value={module.percentage}
            label={`${module.title}: ${module.percentage}% complete`}
          />
          <StatusBadge {...progressStatus(module)} />
        </li>
      ))}
    </ol>
  );
}
