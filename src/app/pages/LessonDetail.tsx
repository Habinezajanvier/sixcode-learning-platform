import { Clock } from "lucide-react";
import { useParams } from "react-router";
import { Breadcrumbs } from "@/app/components/ui/breadcrumbs";
import { CourseOutlineDialog } from "@/app/components/learning/CourseOutlineDialog";
import { CourseSidebar } from "@/app/components/learning/CourseSidebar";
import { ExerciseCard } from "@/app/components/learning/ExerciseCard";
import { LessonContent } from "@/app/components/learning/LessonContent";
import { LessonFooter } from "@/app/components/learning/LessonFooter";
import { LoadError } from "@/app/components/learning/LoadError";
import { MetaItem } from "@/app/components/learning/MetaItem";
import { PageSkeleton } from "@/app/components/ui/page-skeleton";
import { Section } from "@/app/components/ui/section";
import { Skeleton } from "@/app/components/ui/skeleton";
import { Typography } from "@/app/components/ui/typography";
import {
  useCourseOutline,
  useExercises,
  useLesson,
} from "@/app/hooks/learning.hooks";
import {
  useCourseProgress,
  useLessonStatuses,
} from "@/app/hooks/progress.hooks";
import { isUuid, notFound } from "@/app/lib/ids";
import { learnPaths, lessonContext } from "@/app/lib/learning";
import { MAX_PAGE_SIZE } from "@/app/lib/api/request";

const NO_STATUSES = new Map<string, LessonProgressStatus>();

export function LessonDetail() {
  const { courseId = "", lessonId } = useParams();
  const lesson = useLesson(lessonId);
  const outline = useCourseOutline(courseId);
  const { data: progress } = useCourseProgress(courseId);
  const { data: statuses = NO_STATUSES } = useLessonStatuses(courseId);
  const { data: exercises } = useExercises(
    { lessonId, limit: MAX_PAGE_SIZE },
    isUuid(lessonId),
  );

  const context = outline.data
    ? lessonContext(outline.data, lessonId ?? "")
    : undefined;

  const error =
    isUuid(courseId) && isUuid(lessonId) ? lesson.error : notFound("Lesson");

  return (
    <div className="grid gap-10 lg:grid-cols-[16rem_minmax(0,1fr)] xl:gap-16">
      <aside className="hidden lg:block">
        <div className="sticky top-24">
          {outline.data ? (
            <CourseSidebar
              outline={outline.data}
              statuses={statuses}
              progress={progress}
              activeLessonId={lessonId ?? ""}
            />
          ) : (
            <Skeleton className="h-80 w-full rounded-xl" />
          )}
        </div>
      </aside>

      <div className="max-w-3xl min-w-0">
        {error ? (
          <LoadError error={error} entity="lesson" onRetry={lesson.refetch} />
        ) : !lesson.data ? (
          <PageSkeleton />
        ) : (
          <div className="space-y-10">
            <div className="space-y-4">
              <Breadcrumbs
                items={[
                  outline.data
                    ? {
                        label: outline.data.title,
                        to: learnPaths.course(courseId),
                      }
                    : { label: "Course", to: learnPaths.course(courseId) },
                  ...(context?.module ? [{ label: context.module.title }] : []),
                ]}
              />
              {outline.data && (
                <div className="lg:hidden">
                  <CourseOutlineDialog
                    outline={outline.data}
                    statuses={statuses}
                    progress={progress}
                    activeLessonId={lesson.data.id}
                  />
                </div>
              )}
              {context?.moduleNumber && (
                <Typography variant="overline" className="font-mono">
                  Module {context.moduleNumber}
                </Typography>
              )}
              <Typography variant="h1">{lesson.data.title}</Typography>
              {lesson.data.estimatedDuration !== null && (
                <MetaItem icon={Clock}>
                  {lesson.data.estimatedDuration} min read
                </MetaItem>
              )}
            </div>

            <LessonContent
              content={lesson.data.content}
              contentType={lesson.data.contentType}
            />

            {exercises && exercises.data.length > 0 && (
              <Section
                title="Practice"
                description="Open an exercise in the IDE to apply what you just learned."
              >
                <div className="space-y-4">
                  {exercises.data.map((exercise) => (
                    <ExerciseCard key={exercise.id} exercise={exercise} />
                  ))}
                </div>
              </Section>
            )}

            <LessonFooter
              courseId={courseId}
              lessonId={lesson.data.id}
              completed={statuses.get(lesson.data.id) === "completed"}
              previous={context?.previous}
              next={context?.next}
              nextModule={context?.nextModule}
            />
          </div>
        )}
      </div>
    </div>
  );
}
