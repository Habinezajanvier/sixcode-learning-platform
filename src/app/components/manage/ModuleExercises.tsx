import { Plus } from "lucide-react";
import { Link } from "react-router";
import { Badge } from "@/app/components/ui/badge";
import { Button } from "@/app/components/ui/button";
import { Skeleton } from "@/app/components/ui/skeleton";
import { StatusBadge } from "@/app/components/ui/status-badge";
import { Typography } from "@/app/components/ui/typography";
import {
  useModuleExercises,
  useReorderContent,
} from "@/app/hooks/content.hooks";
import { publicationStatus } from "@/app/lib/content";
import { languageNames, learnPaths } from "@/app/lib/learning";
import { OrderedList } from "./OrderedList";

/** A module's exercises in authored order, with the way to write another. */
export function ModuleExercises({ module }: { module: IModule }) {
  const exercises = useModuleExercises(module.id);
  const reorder = useReorderContent("exercises");

  return (
    <div className="space-y-3">
      {exercises.isPending ? (
        <Skeleton className="h-16 rounded-xl" />
      ) : exercises.isError ? (
        <div className="flex items-center gap-3">
          <Typography variant="small">
            The exercises couldn't be loaded.
          </Typography>
          <Button
            variant="neutral"
            size="sm"
            onClick={() => void exercises.refetch()}
          >
            Try again
          </Button>
        </div>
      ) : exercises.data.length === 0 ? (
        <Typography variant="small" className="text-muted-foreground">
          No exercises yet.
        </Typography>
      ) : (
        <OrderedList
          label={`Exercises of ${module.title}`}
          items={exercises.data}
          itemName={(exercise) => exercise.title}
          isSaving={reorder.isPending}
          onReorder={(items) => reorder.mutate(items)}
          renderItem={(exercise) => (
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <Link
                to={learnPaths.manageExercise(exercise.id)}
                className="font-medium hover:underline"
              >
                {exercise.title}
              </Link>
              <StatusBadge {...publicationStatus(exercise.status)} />
              {exercise.visibility === "contest_only" && (
                <Badge variant="outline">Contests only</Badge>
              )}
              <span className="text-muted-foreground">
                {languageNames(exercise.languages.map((l) => l.language)).join(
                  ", ",
                ) || "No languages"}
              </span>
            </div>
          )}
        />
      )}
      <Button asChild variant="neutral" size="sm">
        <Link to={learnPaths.newExercise(module.id)}>
          <Plus aria-hidden />
          New exercise
        </Link>
      </Button>
    </div>
  );
}
