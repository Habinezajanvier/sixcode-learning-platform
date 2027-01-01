import { Controller, useForm, useWatch, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Checkbox } from "@/app/components/ui/checkbox";
import { CodeEditor } from "@/app/components/ui/code-editor";
import { Input } from "@/app/components/ui/input";
import { FieldHint, FormField, Label } from "@/app/components/ui/label";
import { Select } from "@/app/components/ui/select";
import { editorLanguage } from "@/app/lib/exercise";
import { fileFormValues } from "@/app/lib/exerciseForm";
import { normalizePath } from "@/app/lib/workspaceFiles";
import {
  exerciseFileSchema,
  type ExerciseFileFormValues,
} from "@/app/lib/zod-schema";
import { FormActions } from "./FormActions";

interface ExerciseFileFormProps {
  exercise: IManagedExercise;
  /** Absent when adding a file. */
  file?: IExerciseFile;
  /** The language a new file starts in; "" for every language. */
  languageId: string;
  isPending: boolean;
  onSubmit: (values: ExerciseFileFormValues) => void;
  onCancel: () => void;
}

export function ExerciseFileForm({
  exercise,
  file,
  languageId,
  isPending,
  onSubmit,
  onCancel,
}: ExerciseFileFormProps) {
  // Paths are unique within a language, or among the shared files.
  const resolver: Resolver<ExerciseFileFormValues> = (values, ...rest) => {
    const taken = exercise.files
      .filter(
        (f) =>
          f.id !== file?.id &&
          (f.exerciseLanguageId ?? "") === values.exerciseLanguageId,
      )
      .map((f) => normalizePath(f.filePath) ?? f.filePath);
    return zodResolver(exerciseFileSchema(taken))(values, ...rest);
  };
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<ExerciseFileFormValues>({
    resolver,
    defaultValues: fileFormValues(file, languageId),
  });
  const [filePath, language, fileLanguageId] = useWatch({
    control,
    name: ["filePath", "language", "exerciseLanguageId"],
  });
  const owner = exercise.languages.find((l) => l.id === fileLanguageId);

  return (
    <form
      noValidate
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col gap-4"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          id="file-path"
          label="Path"
          required
          hint="Folders are separated by /, as in src/main.py."
          error={errors.filePath?.message}
        >
          <Input
            id="file-path"
            className="font-mono"
            aria-invalid={!!errors.filePath}
            {...register("filePath")}
          />
        </FormField>
        <FormField id="file-owner" label="Used by">
          <Select id="file-owner" {...register("exerciseLanguageId")}>
            <option value="">Every language</option>
            {exercise.languages.map((l) => (
              <option key={l.id} value={l.id}>
                {l.executionProfile.name} only
              </option>
            ))}
          </Select>
        </FormField>
      </div>
      <FormField
        id="file-language"
        label="Editor language"
        optional
        hint="Leave empty to go by the file's extension."
        error={errors.language?.message}
      >
        <Input id="file-language" {...register("language")} />
      </FormField>
      <fieldset className="flex flex-wrap gap-x-6 gap-y-2">
        <legend className="sr-only">File rules</legend>
        <Checkbox
          label="Entry point"
          description="The program starts here."
          {...register("isEntryPoint")}
        />
        <Checkbox
          label="Required"
          description="Learners can't delete it."
          {...register("isRequired")}
        />
        <Checkbox
          label="Read-only"
          description="Learners can't change it."
          {...register("isReadOnly")}
        />
      </fieldset>
      <div className="flex flex-col gap-2">
        <Label>Starter content</Label>
        <Controller
          control={control}
          name="content"
          render={({ field }) => (
            <CodeEditor
              value={field.value}
              onChange={field.onChange}
              language={editorLanguage(
                { filePath, language: language || null },
                owner,
              )}
              path={`authoring/${exercise.id}/${file?.id ?? "new"}/${filePath}`}
              height={280}
              aria-label="Starter content"
            />
          )}
        />
        <FieldHint>What learners find in the file when they start.</FieldHint>
      </div>
      <FormActions
        submitLabel={file ? "Save file" : "Add file"}
        isPending={isPending}
        onCancel={onCancel}
      />
    </form>
  );
}
