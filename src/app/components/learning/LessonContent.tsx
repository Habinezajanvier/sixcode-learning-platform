import { Alert } from "@/app/components/ui/alert";

interface LessonContentProps {
  content: string | null;
  contentType: LessonContentType;
}

// Lessons arrive as Markdown source. Rendering it needs a Markdown renderer, which
// Task 3.4 adds; until then the source is shown as written so nothing is lost.
export function LessonContent({ content, contentType }: LessonContentProps) {
  if (contentType !== "markdown") {
    return (
      <Alert variant="info" title="This lesson format isn't supported yet">
        {contentType === "video" ? "Video" : "Interactive"} lessons arrive in a
        later release.
      </Alert>
    );
  }

  if (!content?.trim()) {
    return (
      <Alert variant="info" title="This lesson has no content yet">
        Check back soon.
      </Alert>
    );
  }

  return (
    <article className="text-base leading-7 break-words whitespace-pre-wrap text-foreground/90">
      {content}
    </article>
  );
}
