import { Plus } from "lucide-react";
import { Link } from "react-router";
import { Badge } from "@/app/components/ui/badge";
import { Button } from "@/app/components/ui/button";
import { Skeleton } from "@/app/components/ui/skeleton";
import { Typography } from "@/app/components/ui/typography";
import { useModuleLessons, useReorderContent } from "@/app/hooks/content.hooks";
import { learnPaths } from "@/app/lib/learning";
import { OrderedList } from "./OrderedList";

const TYPES: Record<LessonContentType, string> = {
  markdown: "Reading",
  video: "Video",
  interactive: "Interactive",
};

/** A module's lessons in reading order, with the way to write another. */
export function ModuleLessons({ module }: { module: IModule }) {
  const lessons = useModuleLessons(module.id);
  const reorder = useReorderContent("lessons");

  return (
    <div className="space-y-3">
      {lessons.isPending ? (
        <Skeleton className="h-16 rounded-xl" />
      ) : lessons.isError ? (
        <div className="flex items-center gap-3">
          <Typography variant="small">
            The lessons couldn't be loaded.
          </Typography>
          <Button
            variant="neutral"
            size="sm"
            onClick={() => void lessons.refetch()}
          >
            Try again
          </Button>
        </div>
      ) : lessons.data.length === 0 ? (
        <Typography variant="small" className="text-muted-foreground">
          No lessons yet.
        </Typography>
      ) : (
        <OrderedList
          label={`Lessons of ${module.title}`}
          items={lessons.data}
          itemName={(lesson) => lesson.title}
          isSaving={reorder.isPending}
          onReorder={(items) => reorder.mutate(items)}
          renderItem={(lesson) => (
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <Link
                to={learnPaths.manageLesson(lesson.id)}
                className="font-medium hover:underline"
              >
                {lesson.title}
              </Link>
              <Badge variant="outline">{TYPES[lesson.contentType]}</Badge>
              {lesson.estimatedDuration && (
                <span className="text-muted-foreground">
                  {lesson.estimatedDuration} min
                </span>
              )}
            </div>
          )}
        />
      )}
      <Button asChild variant="neutral" size="sm">
        <Link to={learnPaths.newLesson(module.id)}>
          <Plus aria-hidden />
          New lesson
        </Link>
      </Button>
    </div>
  );
}
