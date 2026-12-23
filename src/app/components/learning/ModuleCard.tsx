import { Card } from "@/app/components/ui/card";
import { Typography } from "@/app/components/ui/typography";
import type { IModuleOutline } from "@/app/lib/learning";
import { LessonRow } from "./LessonRow";

interface ModuleCardProps {
  courseId: string;
  module: IModuleOutline;
  completed: Set<string>;
  /** One-based module number within the course. */
  number: number;
}

export function ModuleCard({
  courseId,
  module,
  completed,
  number,
}: ModuleCardProps) {
  const done = module.lessons.filter((l) => completed.has(l.id)).length;

  return (
    <Card className="gap-0 overflow-hidden">
      <div className="flex items-start justify-between gap-4 border-b px-6 py-5">
        <div className="space-y-1">
          <Typography variant="overline" className="font-mono">
            Module {number}
          </Typography>
          <Typography variant="h4">{module.title}</Typography>
          {module.description && (
            <Typography variant="small" className="text-muted-foreground">
              {module.description}
            </Typography>
          )}
        </div>
        <Typography variant="mono" className="shrink-0 text-xs">
          {done}/{module.lessons.length}
        </Typography>
      </div>
      {module.lessons.length === 0 ? (
        <Typography variant="small" className="px-6 py-4 text-muted-foreground">
          No lessons in this module yet.
        </Typography>
      ) : (
        <ul className="divide-y divide-border">
          {module.lessons.map((lesson) => (
            <LessonRow
              key={lesson.id}
              courseId={courseId}
              lesson={lesson}
              completed={completed.has(lesson.id)}
            />
          ))}
        </ul>
      )}
    </Card>
  );
}
