import type { LessonHeading } from "@/app/lib/markdown";
import { cn } from "@/app/components/ui/utils";
import { Typography } from "@/app/components/ui/typography";

const MIN_ENTRIES = 2;

export function LessonToc({ headings }: { headings: LessonHeading[] }) {
  const top = Math.min(...headings.map((h) => h.level));
  const entries = headings.filter((h) => h.level <= top + 1);
  if (entries.length < MIN_ENTRIES) return null;

  return (
    <nav aria-label="On this page" className="space-y-3">
      <Typography variant="overline" className="font-mono">
        On this page
      </Typography>
      <ul className="space-y-1.5 border-l text-sm">
        {entries.map((heading) => (
          <li key={heading.id}>
            <a
              href={`#${heading.id}`}
              className={cn(
                "-ml-px block border-l border-transparent py-0.5 text-muted-foreground hover:border-foreground hover:text-foreground",
                heading.level === top ? "pl-3" : "pl-6",
              )}
            >
              {heading.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
