import { Button } from "@/app/components/ui/button";
import { Card, CardContent } from "@/app/components/ui/card";
import { cn } from "@/app/components/ui/utils";
import { Skeleton } from "@/app/components/ui/skeleton";
import { StatusBadge } from "@/app/components/ui/status-badge";
import { Typography } from "@/app/components/ui/typography";
import { enrollmentStatus, isEnrolled } from "@/app/lib/progress";
import { CompletionMeter } from "./CompletionMeter";
import { PathActions } from "./PathActions";

interface EnrollmentPanelProps {
  path: ILearningPath;
  progress: ILearningPathProgress | undefined;
  isPending: boolean;
  onRetry: () => void;
  className?: string;
}

export function EnrollmentPanel({
  path,
  progress,
  isPending,
  onRetry,
  className,
}: EnrollmentPanelProps) {
  if (isPending)
    return <Skeleton className={cn("h-44 rounded-xl", className)} />;

  return (
    <Card className={className}>
      <CardContent className="space-y-5 py-6">
        {!progress ? (
          // The courses still render below, so this failure stays small.
          <div className="space-y-3">
            <Typography variant="small">
              Your progress on this path couldn't be loaded.
            </Typography>
            <Button variant="neutral" size="sm" onClick={onRetry}>
              Try again
            </Button>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between gap-3">
              <Typography variant="h4">Your progress</Typography>
              <StatusBadge {...enrollmentStatus(progress.enrollment)} />
            </div>
            {isEnrolled(progress.enrollment) || progress.percentage > 0 ? (
              <CompletionMeter progress={progress} />
            ) : (
              <Typography variant="small" className="text-muted-foreground">
                Join to follow this path from your dashboard. You can open any
                course without joining.
              </Typography>
            )}
            <PathActions path={path} progress={progress} />
          </>
        )}
      </CardContent>
    </Card>
  );
}
