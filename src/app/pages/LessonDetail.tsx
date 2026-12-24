import { useMemo } from "react";
import { useParams } from "react-router";
import { CourseSidebar } from "@/app/components/learning/CourseSidebar";
import { LessonContent } from "@/app/components/learning/LessonContent";
import { LessonFooter } from "@/app/components/learning/LessonFooter";
import { LessonHeader } from "@/app/components/learning/LessonHeader";
import { LessonPractice } from "@/app/components/learning/LessonPractice";
import { LessonToc } from "@/app/components/learning/LessonToc";
import { LoadError } from "@/app/components/learning/LoadError";
import { ResumeReading } from "@/app/components/learning/ResumeReading";
import { PageSkeleton } from "@/app/components/ui/page-skeleton";
import { Skeleton } from "@/app/components/ui/skeleton";
import { useCourseOutline, useLesson } from "@/app/hooks/learning.hooks";
import {
  useCourseProgress,
  useLessonStatuses,
  useRecordLessonVisit,
} from "@/app/hooks/progress.hooks";
import { useReadingPosition } from "@/app/hooks/readingPosition.hooks";
import { isUuid, notFound } from "@/app/lib/ids";
import { lessonContext } from "@/app/lib/learning";
import { lessonDocument } from "@/app/lib/markdown";

const NO_STATUSES = new Map<string, LessonProgressStatus>();

export function LessonDetail() {
  const { courseId = "", lessonId } = useParams();
  const lesson = useLesson(lessonId);
  const outline = useCourseOutline(courseId);
  const { data: progress } = useCourseProgress(courseId);
  const lessonStatuses = useLessonStatuses(courseId);
  const statuses = lessonStatuses.data ?? NO_STATUSES;
  const status = lessonId ? statuses.get(lessonId) : undefined;
  const completed = status === "completed";

  useRecordLessonVisit(
    lessonId,
    status,
    !!lesson.data && !lessonStatuses.isPending,
  );
  const position = useReadingPosition(lessonId, !!lesson.data && !completed);
  const document = useMemo(
    () => (lesson.data ? lessonDocument(lesson.data) : undefined),
    [lesson.data],
  );
  const context = outline.data
    ? lessonContext(outline.data, lessonId ?? "")
    : undefined;

  const error =
    isUuid(courseId) && isUuid(lessonId) ? lesson.error : notFound("Lesson");

  return (
    <div className="grid gap-10 lg:grid-cols-[16rem_minmax(0,1fr)] xl:grid-cols-[16rem_minmax(0,1fr)_12rem] xl:gap-12">
      <aside className="hidden lg:block">
        <div className="sticky top-24 max-h-[calc(100dvh-8rem)] overflow-y-auto pb-6">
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
        ) : !lesson.data || !document ? (
          <PageSkeleton />
        ) : (
          <div className="space-y-10">
            <LessonHeader
              lesson={lesson.data}
              courseId={courseId}
              outline={outline.data}
              module={context?.module}
              moduleNumber={context?.moduleNumber}
              statuses={statuses}
              progress={progress}
            />
            {!completed && (
              <ResumeReading
                lessonId={lesson.data.id}
                offset={position.saved}
              />
            )}
            <LessonContent
              title={lesson.data.title}
              moduleId={lesson.data.moduleId}
              document={document}
            />
            <LessonPractice lesson={lesson.data} />
            <LessonFooter
              courseId={courseId}
              lessonId={lesson.data.id}
              completed={completed}
              onComplete={position.forget}
              previous={context?.previous}
              next={context?.next}
              nextModule={context?.nextModule}
            />
          </div>
        )}
      </div>

      {document && (
        <aside className="hidden xl:block">
          <div className="sticky top-24">
            <LessonToc headings={document.headings} />
          </div>
        </aside>
      )}
    </div>
  );
}
