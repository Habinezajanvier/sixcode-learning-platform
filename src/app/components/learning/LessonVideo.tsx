import { Alert } from "@/app/components/ui/alert";
import { Typography } from "@/app/components/ui/typography";
import { videoEmbedUrl } from "@/app/lib/lessonMedia";
import { LessonVideoFile } from "./LessonVideoFile";

interface LessonVideoProps {
  video: IVideoPayload;
  title: string;
}

const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

export function LessonVideo({ video, title }: LessonVideoProps) {
  const { source, durationSeconds } = video;
  const embed =
    source.kind === "external"
      ? videoEmbedUrl(source.provider, source.url)
      : undefined;

  if (source.kind === "external" && !embed) {
    return (
      <Alert variant="warning" title="This video can't be played here">
        Its link isn't a video on {source.provider}. Let your instructor know.
      </Alert>
    );
  }

  return (
    <figure className="space-y-2">
      <div className="aspect-video overflow-hidden rounded-xl border bg-muted">
        {embed ? (
          <iframe
            src={embed}
            title={`Video: ${title}`}
            allow="encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
            loading="lazy"
            className="size-full"
          />
        ) : (
          source.kind === "file" && (
            <LessonVideoFile
              video={video}
              fileId={source.fileId}
              title={title}
            />
          )
        )}
      </div>
      {durationSeconds && (
        <Typography
          as="figcaption"
          variant="caption"
          className="font-mono text-muted-foreground"
        >
          Video · {clock(durationSeconds)}
        </Typography>
      )}
    </figure>
  );
}
