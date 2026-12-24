import { Link } from "react-router";
import { CompletionMeter } from "@/app/components/learning/CompletionMeter";
import { Card, CardContent } from "@/app/components/ui/card";
import { ErrorState } from "@/app/components/ui/error-state";
import { Skeleton } from "@/app/components/ui/skeleton";
import { StatusBadge } from "@/app/components/ui/status-badge";
import { Typography } from "@/app/components/ui/typography";
import { useLearningPathProgress } from "@/app/hooks/progress.hooks";
import { timeAgo } from "@/app/lib/format";
import { learnPaths } from "@/app/lib/learning";
import { enrollmentStatus } from "@/app/lib/progress";
import { CourseProgressRow } from "./CourseProgressRow";

export function PathProgressCard({
  enrollment,
}: {
  enrollment: IEnrollmentWithPath;
}) {
  const progress = useLearningPathProgress(enrollment.learningPathId);
  const title = enrollment.learningPath.title;

  return (
    <Card>
      <CardContent className="space-y-5 py-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <Typography variant="h4" as="h3">
              <Link
                to={learnPaths.path(enrollment.learningPathId)}
                className="hover:text-brand"
              >
                {title}
              </Link>
            </Typography>
            {enrollment.lastActivityAt && (
              <Typography variant="caption">
                Last active {timeAgo(enrollment.lastActivityAt)}
              </Typography>
            )}
          </div>
          <StatusBadge {...enrollmentStatus(enrollment)} />
        </div>

        {progress.isPending ? (
          <Skeleton className="h-32 w-full rounded-lg" />
        ) : progress.error ? (
          <ErrorState
            error={progress.error}
            entity="path progress"
            onRetry={progress.refetch}
            className="py-6"
          />
        ) : (
          <>
            <CompletionMeter progress={progress.data} name={title} />
            {progress.data.courses.length > 0 && (
              <ol className="divide-y divide-border border-t border-border">
                {progress.data.courses.map((course) => (
                  <CourseProgressRow key={course.courseId} course={course} />
                ))}
              </ol>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
