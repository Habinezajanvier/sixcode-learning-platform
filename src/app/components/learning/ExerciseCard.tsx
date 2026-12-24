import { ArrowRight, Code2 } from "lucide-react";
import { Link } from "react-router";
import { Badge } from "@/app/components/ui/badge";
import { Button } from "@/app/components/ui/button";
import { Card, CardContent } from "@/app/components/ui/card";
import { StatusBadge } from "@/app/components/ui/status-badge";
import { Typography } from "@/app/components/ui/typography";
import { learnPaths } from "@/app/lib/learning";
import { exerciseStatus } from "@/app/lib/progress";
import { DifficultyBadge } from "./DifficultyBadge";

interface ExerciseCardProps {
  exercise: IExercise;
  /** The learner's attempts, once loaded; absent when they never tried it. */
  progress?: IExerciseProgress;
}

export function ExerciseCard({ exercise, progress }: ExerciseCardProps) {
  const status = exerciseStatus(progress);
  return (
    <Card>
      <CardContent className="flex flex-col gap-4 py-6 sm:flex-row sm:items-center">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
          <Code2 className="size-5" />
        </span>
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <Typography variant="label">{exercise.title}</Typography>
            <Badge variant="outline" className="capitalize">
              {exercise.exerciseType}
            </Badge>
            <DifficultyBadge difficulty={exercise.difficulty} />
            {status && <StatusBadge {...status} />}
          </div>
          {exercise.description && (
            <Typography
              variant="small"
              className="line-clamp-2 text-muted-foreground"
            >
              {exercise.description}
            </Typography>
          )}
        </div>
        {progress?.bestScore != null && (
          <Typography variant="caption" className="shrink-0 font-mono">
            Best {progress.bestScore}/{exercise.maxScore}
          </Typography>
        )}
        <Button asChild variant="outline" className="shrink-0">
          <Link to={learnPaths.exercise(exercise.id)}>
            Open in IDE
            <ArrowRight />
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
}
