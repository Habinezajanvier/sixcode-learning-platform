import { ArrowRight, BookOpen, Code2, Layers, Target } from "lucide-react";
import { Link, useParams } from "react-router";
import { Breadcrumbs } from "@/app/components/learning/Breadcrumbs";
import { LoadError } from "@/app/components/learning/LoadError";
import { ModuleCard } from "@/app/components/learning/ModuleCard";
import { Button } from "@/app/components/ui/button";
import { EmptyState } from "@/app/components/ui/empty-state";
import { PageSkeleton } from "@/app/components/ui/page-skeleton";
import { Section } from "@/app/components/ui/section";
import { StatGridCard } from "@/app/components/ui/stat-grid-card";
import { Typography } from "@/app/components/ui/typography";
import { useCourseOutline, useLearningPath } from "@/app/hooks/learning.hooks";
import {
  useCompletedLessons,
  useCourseProgress,
} from "@/app/hooks/progress.hooks";
import { isUuid, notFound } from "@/app/lib/ids";
import { learnPaths, nextLesson } from "@/app/lib/learning";

const NONE = new Set<string>();

export function CourseDetail() {
  const { courseId } = useParams();
  const outline = useCourseOutline(courseId);
  const { data: path } = useLearningPath(outline.data?.learningPathId);
  const { data: progress } = useCourseProgress(courseId);
  const { data: completed = NONE } = useCompletedLessons(courseId);

  const error = isUuid(courseId) ? outline.error : notFound("Course");
  if (error)
    return (
      <LoadError error={error} entity="course" onRetry={outline.refetch} />
    );
  if (outline.isPending) return <PageSkeleton />;

  const course = outline.data!;
  const upNext = nextLesson(course, completed);

  return (
    <div className="space-y-12">
      <div className="space-y-5">
        <Breadcrumbs
          items={[
            { label: "Learning paths", to: learnPaths.index() },
            ...(path
              ? [{ label: path.title, to: learnPaths.path(path.id) }]
              : []),
            { label: course.title },
          ]}
        />
        <div className="max-w-2xl space-y-4">
          <Typography variant="h1">{course.title}</Typography>
          {course.description && (
            <Typography variant="lead">{course.description}</Typography>
          )}
        </div>
        {upNext && (
          <Button asChild size="lg">
            <Link to={learnPaths.lesson(course.id, upNext.id)}>
              {completed.size > 0
                ? `Continue: ${upNext.title}`
                : "Start course"}
              <ArrowRight />
            </Link>
          </Button>
        )}
      </div>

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
                completed={completed}
                number={index + 1}
              />
            ))}
          </div>
        )}
      </Section>
    </div>
  );
}
