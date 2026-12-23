import { useParams } from "react-router";
import { Breadcrumbs } from "@/app/components/ui/breadcrumbs";
import { CourseCard } from "@/app/components/learning/CourseCard";
import { EnrollmentPanel } from "@/app/components/learning/EnrollmentPanel";
import { DifficultyBadge } from "@/app/components/learning/DifficultyBadge";
import { LoadError } from "@/app/components/learning/LoadError";
import { EmptyState } from "@/app/components/ui/empty-state";
import { PageSkeleton } from "@/app/components/ui/page-skeleton";
import { Section } from "@/app/components/ui/section";
import { Typography } from "@/app/components/ui/typography";
import { useCourses, useLearningPath } from "@/app/hooks/learning.hooks";
import { useLearningPathProgress } from "@/app/hooks/progress.hooks";
import { isUuid, notFound } from "@/app/lib/ids";
import { learnPaths } from "@/app/lib/learning";
import { MAX_PAGE_SIZE } from "@/app/lib/api/request";

export function LearningPathDetail() {
  const { pathId } = useParams();
  const path = useLearningPath(pathId);
  const courses = useCourses(
    { learningPathId: pathId, status: "published", limit: MAX_PAGE_SIZE },
    isUuid(pathId),
  );
  // Progress decorates the page; if it fails, the courses still show without it.
  const progress = useLearningPathProgress(pathId);

  const error = !isUuid(pathId)
    ? notFound("Learning path")
    : (path.error ?? courses.error);
  if (error) {
    return (
      <LoadError
        error={error}
        entity="learning path"
        onRetry={() => {
          void path.refetch();
          void courses.refetch();
        }}
      />
    );
  }
  if (!path.data || !courses.data) return <PageSkeleton />;

  const courseProgress = (id: string) =>
    progress.data?.courses.find((course) => course.courseId === id);

  return (
    <div className="space-y-12">
      <div className="space-y-5">
        <Breadcrumbs
          items={[
            { label: "Learning paths", to: learnPaths.catalog() },
            { label: path.data.title },
          ]}
        />
        <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-2xl space-y-4">
            <DifficultyBadge difficulty={path.data.difficulty} />
            <Typography variant="h1">{path.data.title}</Typography>
            {path.data.description && (
              <Typography variant="lead">{path.data.description}</Typography>
            )}
          </div>
          <EnrollmentPanel
            path={path.data}
            progress={progress.data}
            isPending={progress.isPending}
            onRetry={() => void progress.refetch()}
            className="w-full shrink-0 lg:w-80"
          />
        </div>
      </div>

      <Section
        title="Courses"
        description="Take them in order — each builds on the one before."
      >
        {courses.data.data.length === 0 ? (
          <EmptyState
            title="No courses yet"
            description="Courses in this path will appear here once they're published."
          />
        ) : (
          <div className="space-y-4">
            {courses.data.data.map((course, index) => (
              <CourseCard
                key={course.id}
                course={course}
                progress={courseProgress(course.id)}
                step={index + 1}
              />
            ))}
          </div>
        )}
      </Section>
    </div>
  );
}
