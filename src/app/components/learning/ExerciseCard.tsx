import { ArrowRight, Code2 } from "lucide-react";
import { Link } from "react-router";
import { Badge } from "@/app/components/ui/badge";
import { Button } from "@/app/components/ui/button";
import { Card, CardContent } from "@/app/components/ui/card";
import { Typography } from "@/app/components/ui/typography";
import { LANGUAGE_LABELS, learnPaths } from "@/app/lib/learning";
import { DifficultyBadge } from "./DifficultyBadge";
import { RichText } from "./RichText";

export function ExerciseCard({ exercise }: { exercise: IExerciseSummary }) {
  return (
    <Card>
      <CardContent className="flex flex-col gap-4 py-6 sm:flex-row sm:items-center">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
          <Code2 className="size-5" />
        </span>
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <Typography variant="label">{exercise.title}</Typography>
            <Badge variant="outline">
              {LANGUAGE_LABELS[exercise.language]}
            </Badge>
            <DifficultyBadge difficulty={exercise.difficulty} />
          </div>
          <Typography variant="small" className="text-muted-foreground">
            <RichText text={exercise.prompt} />
          </Typography>
        </div>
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
