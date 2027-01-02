import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { SettingsGroup } from "@/app/components/forms/SettingsGroup";
import { SidebarFormLayout } from "@/app/components/forms/SidebarFormLayout";
import { Input } from "@/app/components/ui/input";
import { FormField } from "@/app/components/ui/label";
import { Select } from "@/app/components/ui/select";
import { lessonFormValues } from "@/app/lib/lessonForm";
import { lessonSchema, type LessonFormValues } from "@/app/lib/zod-schema";
import { FormActions } from "./FormActions";
import { LessonMediaFields } from "./LessonMediaFields";
import { MarkdownField } from "./MarkdownField";

interface LessonFormProps {
  lesson?: ILesson;
  moduleId: string;
  submitLabel: string;
  isPending: boolean;
  onSubmit: (values: LessonFormValues) => void;
  /** Told whether there are unsaved changes, so they can be confirmed first. */
  onCancel: (dirty: boolean) => void;
}

export function LessonForm({
  lesson,
  moduleId,
  submitLabel,
  isPending,
  onSubmit,
  onCancel,
}: LessonFormProps) {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isDirty },
  } = useForm<LessonFormValues>({
    resolver: zodResolver(lessonSchema),
    defaultValues: lessonFormValues(lesson),
  });
  const values = useWatch({ control }) as LessonFormValues;
  const markdown = values.contentType === "markdown";

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)}>
      <SidebarFormLayout
        sidebar={
          <>
            <SettingsGroup title="Lesson">
              <FormField id="lesson-type" label="Content type">
                <Select id="lesson-type" {...register("contentType")}>
                  <option value="markdown">Reading (Markdown)</option>
                  <option value="video">Video</option>
                  <option value="interactive">Interactive</option>
                </Select>
              </FormField>
              <FormField
                id="lesson-duration"
                label="Estimated minutes"
                optional
                error={errors.estimatedDuration?.message}
              >
                <Input
                  id="lesson-duration"
                  inputMode="numeric"
                  aria-invalid={!!errors.estimatedDuration}
                  {...register("estimatedDuration")}
                />
              </FormField>
            </SettingsGroup>
            <LessonMediaFields
              values={values}
              register={register}
              errors={errors}
              moduleId={moduleId}
              hasUploadedVideo={
                !!lesson?.payload &&
                "source" in lesson.payload &&
                lesson.payload.source.kind === "file"
              }
            />
          </>
        }
        actions={
          <FormActions
            submitLabel={submitLabel}
            isPending={isPending}
            onCancel={() => onCancel(isDirty)}
          />
        }
      >
        <FormField
          id="lesson-title"
          label="Title"
          required
          error={errors.title?.message}
        >
          <Input
            id="lesson-title"
            aria-invalid={!!errors.title}
            {...register("title")}
          />
        </FormField>
        <MarkdownField
          id="lesson-content"
          label={markdown ? "Content" : "Notes"}
          tall
          value={values.content}
          registration={register("content")}
          error={errors.content?.message}
          hint={markdown ? undefined : "Shown below the media; optional."}
        />
      </SidebarFormLayout>
    </form>
  );
}
