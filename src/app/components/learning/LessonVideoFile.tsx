import { ErrorState } from "@/app/components/ui/error-state";
import { Skeleton } from "@/app/components/ui/skeleton";
import { useSignedFileUrls } from "@/app/hooks/files.hooks";

interface LessonVideoFileProps {
  video: IVideoPayload;
  fileId: string;
  title: string;
}

const languageName = (tag: string) => {
  try {
    return (
      new Intl.DisplayNames(undefined, { type: "language" }).of(tag) ?? tag
    );
  } catch {
    return tag;
  }
};

export function LessonVideoFile({
  video,
  fileId,
  title,
}: LessonVideoFileProps) {
  const captions = video.captions ?? [];
  const { urls, isPending, error, refetch } = useSignedFileUrls([
    fileId,
    ...(video.posterFileId ? [video.posterFileId] : []),
    ...captions.map((caption) => caption.fileId),
  ]);
  const src = urls.get(fileId);

  if (error && !src) {
    return (
      <ErrorState
        error={error}
        entity="video"
        onRetry={refetch}
        className="size-full"
      />
    );
  }
  if (isPending || !src) return <Skeleton className="size-full" />;

  return (
    // Captions come from the API's origin, which <track> only loads over CORS.
    <video
      src={src}
      poster={video.posterFileId && urls.get(video.posterFileId)}
      controls
      preload="metadata"
      crossOrigin="anonymous"
      aria-label={`Video: ${title}`}
      className="size-full"
    >
      {captions.map(
        (caption, i) =>
          urls.has(caption.fileId) && (
            <track
              key={caption.fileId}
              kind="captions"
              src={urls.get(caption.fileId)}
              srcLang={caption.language}
              label={languageName(caption.language)}
              default={i === 0}
            />
          ),
      )}
    </video>
  );
}
