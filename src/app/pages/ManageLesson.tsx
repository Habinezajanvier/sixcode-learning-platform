import { useParams, useSearchParams } from "react-router";
import { LessonEditor } from "@/app/components/manage/LessonEditor";
import { ErrorState } from "@/app/components/ui/error-state";
import { PageSkeleton } from "@/app/components/ui/page-skeleton";
import { useLesson } from "@/app/hooks/learning.hooks";
import { isUuid, notFound } from "@/app/lib/ids";

/** Writes a new lesson (`lessons/new?module=…`) or edits one. */
export function ManageLesson() {
  const { lessonId } = useParams();
  const [search] = useSearchParams();
  const creating = !lessonId;
  const moduleId = (creating && search.get("module")) || undefined;
  const lesson = useLesson(lessonId);

  if (creating) {
    return isUuid(moduleId) ? (
      <LessonEditor moduleId={moduleId!} />
    ) : (
      <ErrorState error={notFound("Module")} entity="module" />
    );
  }
  const error = isUuid(lessonId) ? lesson.error : notFound("Lesson");
  if (error) {
    return (
      <ErrorState
        error={error}
        entity="lesson"
        onRetry={() => void lesson.refetch()}
      />
    );
  }
  if (!lesson.data) return <PageSkeleton />;
  return (
    <LessonEditor
      key={lesson.data.id}
      moduleId={lesson.data.moduleId}
      lesson={lesson.data}
    />
  );
}
