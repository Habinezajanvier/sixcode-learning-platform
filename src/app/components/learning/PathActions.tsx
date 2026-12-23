import { ArrowRight } from "lucide-react";
import { Link } from "react-router";
import { Button } from "@/app/components/ui/button";
import { Spinner } from "@/app/components/ui/spinner";
import { useEnroll } from "@/app/hooks/progress.hooks";
import { learnPaths } from "@/app/lib/learning";
import { isEnrolled, nextCourse } from "@/app/lib/progress";
import { LeavePathButton } from "./LeavePathButton";

interface PathActionsProps {
  path: ILearningPath;
  progress: ILearningPathProgress;
}

export function PathActions({ path, progress }: PathActionsProps) {
  const enroll = useEnroll();
  const upNext = nextCourse(progress);
  const firstCourse = progress.courses[0];

  if (!isEnrolled(progress.enrollment)) {
    return (
      <Button
        size="lg"
        aria-busy={enroll.isPending || undefined}
        disabled={enroll.isPending}
        onClick={() => enroll.mutate(path.id)}
      >
        {enroll.isPending && <Spinner decorative />}
        {progress.enrollment?.status === "dropped"
          ? "Rejoin path"
          : "Join path"}
      </Button>
    );
  }

  const target = upNext ?? firstCourse;
  const label = !upNext
    ? "Review path"
    : progress.percentage === 0
      ? "Start path"
      : `Continue: ${upNext.title}`;

  return (
    <div className="flex flex-wrap items-center gap-3">
      {target && (
        <Button asChild size="lg">
          <Link to={learnPaths.course(target.courseId)}>
            {label}
            <ArrowRight />
          </Link>
        </Button>
      )}
      <LeavePathButton pathId={path.id} title={path.title} />
    </div>
  );
}
