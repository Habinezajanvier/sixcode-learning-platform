import { Clock } from "lucide-react";
import { useParams } from "react-router";
import { Breadcrumbs } from "@/app/components/learning/Breadcrumbs";
import { CourseSidebar } from "@/app/components/learning/CourseSidebar";
import { ExerciseCard } from "@/app/components/learning/ExerciseCard";
import { LessonContent } from "@/app/components/learning/LessonContent";
import { LessonFooter } from "@/app/components/learning/LessonFooter";
import { LoadError } from "@/app/components/learning/LoadError";
import { MetaItem } from "@/app/components/learning/MetaItem";
import { PageSkeleton } from "@/app/components/ui/page-skeleton";
import { Section } from "@/app/components/ui/section";
import { Typography } from "@/app/components/ui/typography";
import { useLesson } from "@/app/hooks/learning.hooks";
import { learnPaths } from "@/app/lib/learning";

export function LessonDetail() {
  const { courseSlug = "", lessonSlug = "" } = useParams();
  const {
    data: lesson,
    error,
    isPending,
    refetch,
  } = useLesson(courseSlug, lessonSlug);

  return (
    <div className="grid gap-10 lg:grid-cols-[16rem_minmax(0,1fr)] xl:gap-16">
      <aside className="hidden lg:block">
        <div className="sticky top-24">
          <CourseSidebar
            courseSlug={courseSlug}
            activeLessonSlug={lessonSlug}
          />
        </div>
      </aside>

      <div className="max-w-3xl min-w-0">
        {isPending ? (
          <PageSkeleton />
        ) : error ? (
          <LoadError error={error} entity="lesson" onRetry={refetch} />
        ) : (
          <div className="space-y-10">
            <div className="space-y-4">
              <Breadcrumbs
                items={[
                  {
                    label: lesson.course.title,
                    to: learnPaths.course(lesson.course.slug),
                  },
                  { label: lesson.module.title },
                ]}
              />
              <Typography variant="h1">{lesson.title}</Typography>
              <MetaItem icon={Clock}>
                {lesson.durationMinutes} min read
              </MetaItem>
            </div>

            <LessonContent lessonId={lesson.id} blocks={lesson.content} />

            {lesson.exercises.length > 0 && (
              <Section
                title="Practice"
                description="Open an exercise in the IDE to apply what you just learned."
              >
                <div className="space-y-4">
                  {lesson.exercises.map((exercise) => (
                    <ExerciseCard key={exercise.id} exercise={exercise} />
                  ))}
                </div>
              </Section>
            )}

            <LessonFooter lesson={lesson} />
          </div>
        )}
      </div>
    </div>
  );
}
