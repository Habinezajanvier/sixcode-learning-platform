import { Alert } from "@/app/components/ui/alert";
import type { LessonDocument } from "@/app/lib/markdown";
import { LessonExercise } from "./LessonExercise";
import { LessonPlayground } from "./LessonPlayground";
import { LessonVideo } from "./LessonVideo";
import { Markdown } from "./markdown/Markdown";

interface LessonContentProps {
  title: string;
  moduleId: string;
  document: LessonDocument;
}

export function LessonContent({
  title,
  moduleId,
  document,
}: LessonContentProps) {
  const { media, body, headings } = document;

  if (!media && !body) {
    return (
      <Alert variant="info" title="This lesson has no content yet">
        Check back soon.
      </Alert>
    );
  }

  return (
    <div className="space-y-8">
      {media?.kind === "video" && (
        <LessonVideo video={media.video} title={title} />
      )}
      {media?.kind === "embed" && (
        <LessonPlayground embed={media} title={title} />
      )}
      {media?.kind === "exercise" && (
        <LessonExercise exerciseId={media.exerciseId} moduleId={moduleId} />
      )}
      {body && <Markdown content={body} headings={headings} />}
    </div>
  );
}
