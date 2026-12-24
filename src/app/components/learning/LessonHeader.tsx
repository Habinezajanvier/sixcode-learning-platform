import { Clock } from "lucide-react";
import { Breadcrumbs } from "@/app/components/ui/breadcrumbs";
import { StatusBadge } from "@/app/components/ui/status-badge";
import { Typography } from "@/app/components/ui/typography";
import { learnPaths, type ICourseOutline } from "@/app/lib/learning";
import { lessonStatus } from "@/app/lib/progress";
import { CourseOutlineDialog } from "./CourseOutlineDialog";
import { MetaItem } from "./MetaItem";

const DURATION_VERB: Record<LessonContentType, string> = {
  markdown: "read",
  video: "watch",
  interactive: "practice",
};

interface LessonHeaderProps {
  lesson: ILesson;
  courseId: string;
  outline?: ICourseOutline;
  module?: IModule;
  moduleNumber?: number;
  statuses: Map<string, LessonProgressStatus>;
  progress?: ICourseProgress;
}

export function LessonHeader({
  lesson,
  courseId,
  outline,
  module,
  moduleNumber,
  statuses,
  progress,
}: LessonHeaderProps) {
  const status = statuses.get(lesson.id);

  return (
    <div className="space-y-4">
      <Breadcrumbs
        items={[
          {
            label: outline?.title ?? "Course",
            to: learnPaths.course(courseId),
          },
          ...(module ? [{ label: module.title }] : []),
        ]}
      />
      {outline && (
        <div className="lg:hidden">
          <CourseOutlineDialog
            outline={outline}
            statuses={statuses}
            progress={progress}
            activeLessonId={lesson.id}
          />
        </div>
      )}
      {moduleNumber && (
        <Typography variant="overline" className="font-mono">
          Module {moduleNumber}
        </Typography>
      )}
      <Typography variant="h1">{lesson.title}</Typography>
      <div className="flex flex-wrap items-center gap-4">
        <StatusBadge {...lessonStatus(status)} />
        {lesson.estimatedDuration !== null && (
          <MetaItem icon={Clock}>
            {lesson.estimatedDuration} min {DURATION_VERB[lesson.contentType]}
          </MetaItem>
        )}
      </div>
    </div>
  );
}
