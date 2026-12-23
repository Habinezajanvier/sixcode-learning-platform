import { ArrowRight, BookOpen, Code2, Layers, Target } from "lucide-react";
import { Link, useParams } from "react-router";
import { Breadcrumbs } from "@/app/components/ui/breadcrumbs";
import { CourseCompleteAlert } from "@/app/components/learning/CourseCompleteAlert";
import { LoadError } from "@/app/components/learning/LoadError";
import { ModuleCard } from "@/app/components/learning/ModuleCard";
import { Button } from "@/app/components/ui/button";
import { EmptyState } from "@/app/components/ui/empty-state";
import { PageSkeleton } from "@/app/components/ui/page-skeleton";
import { Section } from "@/app/components/ui/section";
import { StatGridCard } from "@/app/components/ui/stat-grid-card";
import { StatusBadge } from "@/app/components/ui/status-badge";
import { Typography } from "@/app/components/ui/typography";
import { useCourseOutline, useLearningPath } from "@/app/hooks/learning.hooks";
import {
  useCompletedLessons,
  useCourseProgress,
  useLessonStatuses,
} from "@/app/hooks/progress.hooks";
import { isUuid, notFound } from "@/app/lib/ids";
import { learnPaths, nextLesson } from "@/app/lib/learning";
import { progressStatus } from "@/app/lib/progress";

const NONE = new Set<string>();
const NO_STATUSES = new Map<string, LessonProgressStatus>();

export function CourseDetail() {
  const { courseId } = useParams();
  const outline = useCourseOutline(courseId);
  const { data: path } = useLearningPath(outline.data?.learningPathId);
  const { data: progress } = useCourseProgress(courseId);
  const { data: completed = NONE } = useCompletedLessons(courseId);
  const { data: statuses = NO_STATUSES } = useLessonStatuses(courseId);

  const error = isUuid(courseId) ? outline.error : notFound("Course");
  if (error)
    return (
      <LoadError error={error} entity="course" onRetry={outline.refetch} />
    );
  if (outline.isPending) return <PageSkeleton />;

  const course = outline.data!;
  const upNext = nextLesson(course, completed);
  const finished = progress?.percentage === 100;
  const moduleProgress = (id: string) =>
    progress?.modules.find((module) => module.moduleId === id);

  return (
    <div className="space-y-12">
      <div className="space-y-5">
        <Breadcrumbs
          items={[
            { label: "Learning paths", to: learnPaths.catalog() },
            ...(path
              ? [{ label: path.title, to: learnPaths.path(path.id) }]
              : []),
            { label: course.title },
          ]}
        />
        <div className="max-w-2xl space-y-4">
          {progress && <StatusBadge {...progressStatus(progress)} />}
          <Typography variant="h1">{course.title}</Typography>
          {course.description && (
            <Typography variant="lead">{course.description}</Typography>
          )}
        </div>
        {upNext && (
          <Button asChild size="lg">
            <Link to={learnPaths.lesson(course.id, upNext.id)}>
              {finished
                ? "Review course"
                : completed.size > 0
                  ? `Continue: ${upNext.title}`
                  : "Start course"}
              <ArrowRight />
            </Link>
          </Button>
        )}
      </div>

      {finished && (
        <CourseCompleteAlert
          courseId={course.id}
          learningPathId={course.learningPathId}
        />
      )}

      {progress && (
        <StatGridCard
          stats={[
            {
              label: "Modules",
              value: String(course.modules.length),
              icon: Layers,
            },
            {
              label: "Lessons",
              value: String(progress.totalLessons),
              icon: BookOpen,
            },
            {
              label: "Exercises",
              value: String(progress.totalExercises),
              icon: Code2,
            },
            {
              label: "Progress",
              value: `${progress.percentage}%`,
              caption: `${progress.completedLessons} lessons, ${progress.passedExercises} exercises done`,
              icon: Target,
            },
          ]}
        />
      )}

      <Section title="Course outline">
        {course.modules.length === 0 ? (
          <EmptyState
            title="No modules yet"
            description="This course's modules will appear here."
          />
        ) : (
          <div className="space-y-6">
            {course.modules.map((module, index) => (
              <ModuleCard
                key={module.id}
                courseId={course.id}
                module={module}
                statuses={statuses}
                progress={moduleProgress(module.id)}
                number={index + 1}
                upNextId={finished ? undefined : upNext?.id}
              />
            ))}
          </div>
        )}
      </Section>
    </div>
  );
}
