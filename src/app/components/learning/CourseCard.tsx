import { Clock, Code2, Layers } from "lucide-react";
import { Link } from "react-router";
import { Card, CardContent } from "@/app/components/ui/card";
import { Typography } from "@/app/components/ui/typography";
import { learnPaths, pluralize } from "@/app/lib/learning";
import { CompletionMeter } from "./CompletionMeter";
import { DifficultyBadge } from "./DifficultyBadge";
import { MetaItem } from "./MetaItem";

interface CourseCardProps {
  course: ICourseSummary;
  /** Position of the course within its path, shown as a step number. */
  step: number;
}

export function CourseCard({ course, step }: CourseCardProps) {
  return (
    <Link
      to={learnPaths.course(course.slug)}
      className="group block rounded-xl"
    >
      <Card className="transition-colors group-hover:border-brand/40">
        <CardContent className="flex flex-col gap-6 py-6 sm:flex-row sm:items-start">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary font-mono text-sm font-semibold text-secondary-foreground">
            {String(step).padStart(2, "0")}
          </span>
          <div className="min-w-0 flex-1 space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <Typography variant="h4">{course.title}</Typography>
              <DifficultyBadge difficulty={course.difficulty} />
            </div>
            <Typography variant="small" className="text-muted-foreground">
              {course.summary}
            </Typography>
            <div className="flex flex-wrap gap-4">
              <MetaItem icon={Layers}>
                {pluralize(course.moduleCount, "module")}
              </MetaItem>
              <MetaItem icon={Code2}>
                {pluralize(course.exerciseCount, "exercise")}
              </MetaItem>
              <MetaItem icon={Clock}>{course.estimatedHours} hours</MetaItem>
            </div>
          </div>
          <CompletionMeter
            completed={course.completedLessonCount}
            total={course.lessonCount}
            className="w-full sm:w-48"
          />
        </CardContent>
      </Card>
    </Link>
  );
}
