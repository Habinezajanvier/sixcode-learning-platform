import type { FieldErrors, UseFormRegister } from "react-hook-form";
import { SettingsGroup } from "@/app/components/forms/SettingsGroup";
import { Input } from "@/app/components/ui/input";
import { FormField } from "@/app/components/ui/label";
import { Select } from "@/app/components/ui/select";
import { useModuleExercises } from "@/app/hooks/content.hooks";
import type { LessonFormValues } from "@/app/lib/zod-schema";

interface LessonMediaFieldsProps {
  values: LessonFormValues;
  register: UseFormRegister<LessonFormValues>;
  errors: FieldErrors<LessonFormValues>;
  moduleId: string;
  /** The lesson already plays an uploaded video, which can be kept. */
  hasUploadedVideo: boolean;
}

/** What a video or interactive lesson shows above its notes. */
export function LessonMediaFields({
  values,
  register,
  errors,
  moduleId,
  hasUploadedVideo,
}: LessonMediaFieldsProps) {
  const exercises = useModuleExercises(
    values.contentType === "interactive" ? moduleId : undefined,
  );

  if (values.contentType === "video") {
    return (
      <SettingsGroup title="Video">
        {hasUploadedVideo && (
          <FormField id="lesson-video-source" label="Video">
            <Select id="lesson-video-source" {...register("videoSource")}>
              <option value="file">Keep the uploaded video</option>
              <option value="external">Use a YouTube or Vimeo link</option>
            </Select>
          </FormField>
        )}
        {values.videoSource === "external" && (
          <>
            <FormField id="lesson-video-provider" label="Provider">
              <Select id="lesson-video-provider" {...register("videoProvider")}>
                <option value="youtube">YouTube</option>
                <option value="vimeo">Vimeo</option>
              </Select>
            </FormField>
            <FormField
              id="lesson-video-url"
              label="Video link"
              required
              error={errors.videoUrl?.message}
            >
              <Input
                id="lesson-video-url"
                type="url"
                placeholder="https://"
                aria-invalid={!!errors.videoUrl}
                {...register("videoUrl")}
              />
            </FormField>
          </>
        )}
      </SettingsGroup>
    );
  }
  if (values.contentType !== "interactive") return null;

  return (
    <SettingsGroup title="Interactive">
      <FormField id="lesson-interactive-kind" label="Interactive content">
        <Select id="lesson-interactive-kind" {...register("interactiveKind")}>
          <option value="exercise">An exercise from this module</option>
          <option value="embed">A CodePen, StackBlitz or CodeSandbox</option>
        </Select>
      </FormField>
      {values.interactiveKind === "exercise" ? (
        <FormField
          id="lesson-exercise"
          label="Exercise"
          required
          error={errors.exerciseId?.message}
          hint={
            exercises.data?.length === 0
              ? "This module has no exercises yet."
              : undefined
          }
        >
          <Select
            id="lesson-exercise"
            aria-invalid={!!errors.exerciseId}
            disabled={exercises.isPending}
            {...register("exerciseId")}
          >
            <option value="">Choose an exercise</option>
            {exercises.data?.map((exercise) => (
              <option key={exercise.id} value={exercise.id}>
                {exercise.title}
              </option>
            ))}
          </Select>
        </FormField>
      ) : (
        <>
          <FormField id="lesson-embed-provider" label="Provider">
            <Select id="lesson-embed-provider" {...register("embedProvider")}>
              <option value="codepen">CodePen</option>
              <option value="stackblitz">StackBlitz</option>
              <option value="codesandbox">CodeSandbox</option>
            </Select>
          </FormField>
          <FormField
            id="lesson-embed-url"
            label="Link"
            required
            error={errors.embedUrl?.message}
          >
            <Input
              id="lesson-embed-url"
              type="url"
              placeholder="https://"
              aria-invalid={!!errors.embedUrl}
              {...register("embedUrl")}
            />
          </FormField>
          <FormField
            id="lesson-embed-height"
            label="Height"
            optional
            error={errors.embedHeight?.message}
          >
            <Input
              id="lesson-embed-height"
              inputMode="numeric"
              placeholder="480"
              {...register("embedHeight")}
            />
          </FormField>
        </>
      )}
    </SettingsGroup>
  );
}
