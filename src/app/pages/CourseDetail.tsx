import { ArrowRight, BookOpen, Code2, Layers, Target } from "lucide-react";
import { Link, useParams } from "react-router";
import { Breadcrumbs } from "@/app/components/learning/Breadcrumbs";
import { DifficultyBadge } from "@/app/components/learning/DifficultyBadge";
import { LoadError } from "@/app/components/learning/LoadError";
import { ModuleCard } from "@/app/components/learning/ModuleCard";
import { PageSkeleton } from "@/app/components/ui/page-skeleton";
import { Button } from "@/app/components/ui/button";
import { Section } from "@/app/components/ui/section";
import { StatGridCard } from "@/app/components/ui/stat-grid-card";
import { Typography } from "@/app/components/ui/typography";
import { useCourse } from "@/app/hooks/learning.hooks";
import { completionPercent, learnPaths, nextLesson } from "@/app/lib/learning";

export function CourseDetail() {
  const { courseSlug = "" } = useParams();
  const { data: course, error, isPending, refetch } = useCourse(courseSlug);

  if (isPending) return <PageSkeleton />;
  if (error)
    return <LoadError error={error} entity="course" onRetry={refetch} />;

  const upNext = nextLesson(course);
  const started = course.completedLessonCount > 0;

  return (
    <div className="space-y-12">
      <div className="space-y-5">
        <Breadcrumbs
          items={[
            { label: "Learning paths", to: learnPaths.index() },
            { label: course.path.title, to: learnPaths.path(course.path.slug) },
            { label: course.title },
          ]}
        />
        <div className="max-w-2xl space-y-4">
          <DifficultyBadge difficulty={course.difficulty} />
          <Typography variant="h1">{course.title}</Typography>
          <Typography variant="lead">{course.summary}</Typography>
        </div>
        {upNext && (
          <Button asChild size="lg">
            <Link to={learnPaths.lesson(course.slug, upNext.slug)}>
              {started ? `Continue: ${upNext.title}` : "Start course"}
              <ArrowRight />
            </Link>
          </Button>
        )}
      </div>

      <StatGridCard
        stats={[
          { label: "Modules", value: String(course.moduleCount), icon: Layers },
          {
            label: "Lessons",
            value: String(course.lessonCount),
            icon: BookOpen,
          },
          {
            label: "Exercises",
            value: String(course.exerciseCount),
            icon: Code2,
          },
          {
            label: "Progress",
            value: `${completionPercent(course.completedLessonCount, course.lessonCount)}%`,
            caption: `${course.completedLessonCount} lessons done`,
            icon: Target,
          },
        ]}
      />

      <Section title="Course outline">
        <div className="space-y-6">
          {course.modules.map((module, index) => (
            <ModuleCard
              key={module.id}
              courseSlug={course.slug}
              module={module}
              number={index + 1}
            />
          ))}
        </div>
      </Section>
    </div>
  );
}
