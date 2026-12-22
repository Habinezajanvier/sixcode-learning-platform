import { Badge } from "@/app/components/ui/badge";
import { Separator } from "@/app/components/ui/separator";
import { Typography } from "@/app/components/ui/typography";
import { cn } from "@/app/components/ui/utils";
import { DifficultyBadge } from "@/app/components/learning/DifficultyBadge";
import { RichText } from "@/app/components/learning/RichText";
import { LANGUAGE_LABELS } from "@/app/lib/learning";
import { HintList } from "./HintList";

interface InstructionsPanelProps {
  exercise: IExerciseDetail;
  className?: string;
}

export function InstructionsPanel({
  exercise,
  className,
}: InstructionsPanelProps) {
  return (
    <section
      aria-label="Instructions"
      className={cn("space-y-6 overflow-y-auto p-5 sm:p-6", className)}
    >
      <div className="space-y-3">
        <div className="flex flex-wrap gap-2">
          <Badge variant="outline">{LANGUAGE_LABELS[exercise.language]}</Badge>
          <DifficultyBadge difficulty={exercise.difficulty} />
        </div>
        <Typography variant="h4" as="h2">
          {exercise.title}
        </Typography>
        <Typography variant="small" className="text-muted-foreground">
          <RichText text={exercise.prompt} />
        </Typography>
      </div>

      <Separator />

      <div className="space-y-3">
        <Typography variant="overline" as="h3" className="font-mono">
          Steps
        </Typography>
        <ol className="space-y-3">
          {exercise.instructions.map((step, index) => (
            <li key={index} className="flex gap-3 text-sm leading-6">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-secondary font-mono text-xs font-semibold text-secondary-foreground">
                {index + 1}
              </span>
              <span>
                <RichText text={step} />
              </span>
            </li>
          ))}
        </ol>
      </div>

      {exercise.hints.length > 0 && (
        <>
          <Separator />
          <div className="space-y-3">
            <Typography variant="overline" as="h3" className="font-mono">
              Hints
            </Typography>
            <HintList hints={exercise.hints} />
          </div>
        </>
      )}
    </section>
  );
}
