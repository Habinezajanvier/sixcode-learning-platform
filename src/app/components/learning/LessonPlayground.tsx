import { ExternalLink } from "lucide-react";
import { Alert } from "@/app/components/ui/alert";
import type { LessonMedia } from "@/app/lib/lessonMedia";

interface LessonPlaygroundProps {
  embed: Extract<LessonMedia, { kind: "embed" }>;
  title: string;
}

const PROVIDER_NAMES: Record<EmbedProvider, string> = {
  codepen: "CodePen",
  stackblitz: "StackBlitz",
  codesandbox: "CodeSandbox",
};

export function LessonPlayground({ embed, title }: LessonPlaygroundProps) {
  const name = PROVIDER_NAMES[embed.provider];
  const link = embed.href && (
    <a
      href={embed.href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1 font-medium text-brand underline underline-offset-4"
    >
      Open in {name}
      <ExternalLink className="size-3.5" aria-hidden />
    </a>
  );

  if (!embed.src) {
    return (
      <Alert variant="info" title="This playground opens on another site">
        {link ?? "Its link isn't one we can open. Let your instructor know."}
      </Alert>
    );
  }

  return (
    <figure className="space-y-2">
      <iframe
        src={embed.src}
        title={`Playground: ${title}`}
        style={{ height: embed.height }}
        // Playgrounds run their own scripts; they get no access to this page.
        sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-modals"
        allow="clipboard-write"
        referrerPolicy="strict-origin-when-cross-origin"
        loading="lazy"
        className="w-full rounded-xl border bg-muted"
      />
      {link && <figcaption className="text-sm">{link}</figcaption>}
    </figure>
  );
}
