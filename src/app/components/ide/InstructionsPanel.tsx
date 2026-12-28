import { Markdown } from "@/app/components/learning/markdown/Markdown";
import { Typography } from "@/app/components/ui/typography";
import { cn } from "@/app/components/ui/utils";
import { useModuleExerciseProgress } from "@/app/hooks/progress.hooks";
import { DetailSection } from "./details/DetailSection";
import { ExerciseLanguageList } from "./details/ExerciseLanguageList";
import { ExerciseSamples } from "./details/ExerciseSamples";
import { ExerciseSummary } from "./details/ExerciseSummary";
import { StarterFileList } from "./details/StarterFileList";
import { SubmissionGuide } from "./details/SubmissionGuide";

interface InstructionsPanelProps {
  exercise: IExerciseDetail;
  language?: IExerciseLanguage;
  files: IExerciseFile[];
  entryPath?: string;
  canRun: boolean;
  onOpenFile: (path: string) => void;
  className?: string;
}

export function InstructionsPanel({
  exercise,
  language,
  files,
  entryPath,
  canRun,
  onOpenFile,
  className,
}: InstructionsPanelProps) {
  // The status decorates the summary; without it the details still show.
  const { data: progress } = useModuleExerciseProgress(exercise.moduleId);
  const { description, instructions, inputDescription, outputDescription } =
    exercise;

  return (
    <section
      aria-label="Instructions"
      className={cn("space-y-6 overflow-y-auto p-5 sm:p-6", className)}
    >
      <ExerciseSummary
        exercise={exercise}
        progress={progress?.get(exercise.id)}
      />

      {description && (
        <DetailSection title="Problem">
          <Markdown content={description} />
        </DetailSection>
      )}
      {instructions && (
        <DetailSection title="Instructions">
          <Markdown content={instructions} />
        </DetailSection>
      )}
      {(inputDescription || outputDescription) && (
        <DetailSection title="Input and output">
          {inputDescription && (
            <div className="space-y-1">
              <Typography variant="label" as="h4">
                Input
              </Typography>
              <Markdown content={inputDescription} />
            </div>
          )}
          {outputDescription && (
            <div className="space-y-1">
              <Typography variant="label" as="h4">
                Output
              </Typography>
              <Markdown content={outputDescription} />
            </div>
          )}
        </DetailSection>
      )}
      {exercise.samples.length > 0 && (
        <DetailSection title="Examples">
          <ExerciseSamples samples={exercise.samples} />
        </DetailSection>
      )}
      {exercise.languages.length > 0 && (
        <DetailSection title="Languages">
          <ExerciseLanguageList
            languages={exercise.languages}
            currentId={language?.id}
          />
        </DetailSection>
      )}
      {files.length > 0 && (
        <DetailSection title="Starter files">
          <StarterFileList
            files={files}
            entryPath={entryPath}
            onOpen={onOpenFile}
          />
        </DetailSection>
      )}
      <DetailSection title="Submitting">
        <SubmissionGuide
          exercise={exercise}
          files={files}
          entryPath={entryPath}
          canRun={canRun}
        />
      </DetailSection>
    </section>
  );
}
