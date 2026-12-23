import { BookOpen, Code2 } from "lucide-react";
import { Link } from "react-router";
import { Card, CardContent } from "@/app/components/ui/card";
import { StatusBadge } from "@/app/components/ui/status-badge";
import { Typography } from "@/app/components/ui/typography";
import { learnPaths, pluralize } from "@/app/lib/learning";
import { progressStatus } from "@/app/lib/progress";
import { CompletionMeter } from "./CompletionMeter";
import { MetaItem } from "./MetaItem";

interface CourseCardProps {
  course: ICourse;
  /** The learner's totals for this course, when the path's progress has loaded. */
  progress?: IProgressSummary;
  /** Position of the course within its path, shown as a step number. */
  step: number;
}

export function CourseCard({ course, progress, step }: CourseCardProps) {
  return (
    <Link to={learnPaths.course(course.id)} className="group block rounded-xl">
      <Card className="transition-colors group-hover:border-brand/40">
        <CardContent className="flex flex-col gap-6 py-6 sm:flex-row sm:items-start">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary font-mono text-sm font-semibold text-secondary-foreground">
            {String(step).padStart(2, "0")}
          </span>
          <div className="min-w-0 flex-1 space-y-3">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <Typography variant="h4">{course.title}</Typography>
              {progress && <StatusBadge {...progressStatus(progress)} />}
            </div>
            {course.description && (
              <Typography variant="small" className="text-muted-foreground">
                {course.description}
              </Typography>
            )}
            {progress && (
              <div className="flex flex-wrap gap-4">
                <MetaItem icon={BookOpen}>
                  {pluralize(progress.totalLessons, "lesson")}
                </MetaItem>
                <MetaItem icon={Code2}>
                  {pluralize(progress.totalExercises, "exercise")}
                </MetaItem>
              </div>
            )}
          </div>
          {progress && (
            <CompletionMeter progress={progress} className="w-full sm:w-56" />
          )}
        </CardContent>
      </Card>
    </Link>
  );
}
