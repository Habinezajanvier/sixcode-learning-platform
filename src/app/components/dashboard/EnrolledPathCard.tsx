import { ArrowRight } from "lucide-react";
import { Link } from "react-router";
import { CompletionMeter } from "@/app/components/learning/CompletionMeter";
import { Card, CardContent } from "@/app/components/ui/card";
import { Skeleton } from "@/app/components/ui/skeleton";
import { StatusBadge } from "@/app/components/ui/status-badge";
import { Typography } from "@/app/components/ui/typography";
import { useLearningPathProgress } from "@/app/hooks/progress.hooks";
import { timeAgo } from "@/app/lib/format";
import { learnPaths } from "@/app/lib/learning";

export function EnrolledPathCard({
  enrollment,
}: {
  enrollment: IEnrollmentWithPath;
}) {
  const { data: progress, isPending } = useLearningPathProgress(
    enrollment.learningPathId,
  );
  const completed = enrollment.status === "completed";

  return (
    <Link
      to={learnPaths.path(enrollment.learningPathId)}
      className="group block rounded-xl"
    >
      <Card className="h-full transition-colors group-hover:border-brand/40">
        <CardContent className="flex h-full flex-col gap-4 py-6">
          <div className="flex items-start justify-between gap-3">
            <Typography variant="h4">
              {enrollment.learningPath.title}
            </Typography>
            <StatusBadge
              tone={completed ? "success" : "info"}
              label={completed ? "Completed" : "In progress"}
            />
          </div>
          {enrollment.lastActivityAt && (
            <Typography variant="caption">
              Last active {timeAgo(enrollment.lastActivityAt)}
            </Typography>
          )}
          <div className="mt-auto space-y-4">
            {isPending ? (
              <Skeleton className="h-8 w-full" />
            ) : (
              progress && <CompletionMeter progress={progress} />
            )}
            <span className="inline-flex items-center gap-1.5 text-sm font-medium text-brand">
              {completed ? "Review path" : "Continue"}
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </span>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
