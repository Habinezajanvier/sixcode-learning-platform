import { Card } from "@/app/components/ui/card";
import { Typography } from "@/app/components/ui/typography";
import { LessonRow } from "./LessonRow";

interface ModuleCardProps {
  courseSlug: string;
  module: IModuleDetail;
  /** One-based module number within the course. */
  number: number;
}

export function ModuleCard({ courseSlug, module, number }: ModuleCardProps) {
  const done = module.lessons.filter((l) => l.completed).length;

  return (
    <Card className="gap-0 overflow-hidden">
      <div className="flex items-start justify-between gap-4 border-b px-6 py-5">
        <div className="space-y-1">
          <Typography variant="overline" className="font-mono">
            Module {number}
          </Typography>
          <Typography variant="h4">{module.title}</Typography>
          <Typography variant="small" className="text-muted-foreground">
            {module.summary}
          </Typography>
        </div>
        <Typography variant="mono" className="shrink-0 text-xs">
          {done}/{module.lessons.length}
        </Typography>
      </div>
      <ul className="divide-y divide-border">
        {module.lessons.map((lesson) => (
          <LessonRow key={lesson.id} courseSlug={courseSlug} lesson={lesson} />
        ))}
      </ul>
    </Card>
  );
}
