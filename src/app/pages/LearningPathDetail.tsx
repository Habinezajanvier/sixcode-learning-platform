import { BookOpen, Clock } from "lucide-react";
import { useParams } from "react-router";
import { Breadcrumbs } from "@/app/components/learning/Breadcrumbs";
import { CompletionMeter } from "@/app/components/learning/CompletionMeter";
import { CourseCard } from "@/app/components/learning/CourseCard";
import { DifficultyBadge } from "@/app/components/learning/DifficultyBadge";
import { LoadError } from "@/app/components/learning/LoadError";
import { MetaItem } from "@/app/components/learning/MetaItem";
import { PageSkeleton } from "@/app/components/ui/page-skeleton";
import { Section } from "@/app/components/ui/section";
import { Typography } from "@/app/components/ui/typography";
import { useLearningPath } from "@/app/hooks/learning.hooks";
import { learnPaths, pluralize } from "@/app/lib/learning";

export function LearningPathDetail() {
  const { pathSlug = "" } = useParams();
  const { data: path, error, isPending, refetch } = useLearningPath(pathSlug);

  if (isPending) return <PageSkeleton />;
  if (error)
    return <LoadError error={error} entity="learning path" onRetry={refetch} />;

  return (
    <div className="space-y-12">
      <div className="space-y-5">
        <Breadcrumbs
          items={[
            { label: "Learning paths", to: learnPaths.index() },
            { label: path.title },
          ]}
        />
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl space-y-4">
            <DifficultyBadge difficulty={path.difficulty} />
            <Typography variant="h1">{path.title}</Typography>
            <Typography variant="lead">{path.summary}</Typography>
            <div className="flex flex-wrap gap-4">
              <MetaItem icon={BookOpen}>
                {pluralize(path.courseCount, "course")}
              </MetaItem>
              <MetaItem icon={Clock}>{path.estimatedHours} hours</MetaItem>
            </div>
          </div>
          <CompletionMeter
            completed={path.completedLessonCount}
            total={path.lessonCount}
            className="w-full lg:w-72"
          />
        </div>
      </div>

      <Section
        title="Courses"
        description="Take them in order — each builds on the one before."
      >
        <div className="space-y-4">
          {path.courses.map((course, index) => (
            <CourseCard key={course.id} course={course} step={index + 1} />
          ))}
        </div>
      </Section>
    </div>
  );
}
