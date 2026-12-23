import { DifficultyBadge } from "@/app/components/learning/DifficultyBadge";
import { Badge } from "@/app/components/ui/badge";
import { Separator } from "@/app/components/ui/separator";
import { Typography } from "@/app/components/ui/typography";
import { cn } from "@/app/components/ui/utils";
import { languageLabel } from "@/app/lib/learning";

interface InstructionsPanelProps {
  exercise: IExerciseDetail;
  language?: IExerciseLanguage;
  className?: string;
}

// Task 4.2 adds samples, input/output descriptions and limits; this is the minimum
// the IDE needs to stay usable on real data.
export function InstructionsPanel({
  exercise,
  language,
  className,
}: InstructionsPanelProps) {
  return (
    <section
      aria-label="Instructions"
      className={cn("space-y-6 overflow-y-auto p-5 sm:p-6", className)}
    >
      <div className="space-y-3">
        <div className="flex flex-wrap gap-2">
          {language && (
            <Badge variant="outline">
              {languageLabel(
                language.executionProfile.language,
                language.executionProfile.languageVersion,
              )}
            </Badge>
          )}
          <DifficultyBadge difficulty={exercise.difficulty} />
        </div>
        <Typography variant="h4" as="h2">
          {exercise.title}
        </Typography>
        {exercise.description && (
          <Typography
            variant="small"
            className="whitespace-pre-wrap text-muted-foreground"
          >
            {exercise.description}
          </Typography>
        )}
      </div>

      {exercise.instructions && (
        <>
          <Separator />
          <div className="space-y-3">
            <Typography variant="overline" as="h3" className="font-mono">
              Instructions
            </Typography>
            <Typography variant="small" className="whitespace-pre-wrap">
              {exercise.instructions}
            </Typography>
          </div>
        </>
      )}
    </section>
  );
}
