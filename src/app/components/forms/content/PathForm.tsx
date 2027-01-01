import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormField } from "@/app/components/ui/label";
import { Select } from "@/app/components/ui/select";
import { DIFFICULTIES } from "@/app/lib/content";
import { pathSchema, type PathFormValues } from "@/app/lib/zod-schema";
import { FormActions } from "./FormActions";
import { StatusField } from "./StatusField";
import { TitleDescriptionFields } from "./TitleDescriptionFields";

interface PathFormProps {
  path?: ILearningPath;
  submitLabel: string;
  isPending: boolean;
  onSubmit: (values: PathFormValues) => void;
  onCancel?: () => void;
}

export function PathForm({
  path,
  submitLabel,
  isPending,
  onSubmit,
  onCancel,
}: PathFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<PathFormValues>({
    resolver: zodResolver(pathSchema),
    defaultValues: {
      title: path?.title ?? "",
      description: path?.description ?? "",
      difficulty: path?.difficulty ?? "beginner",
      status: path?.status ?? "draft",
    },
  });

  return (
    <form
      noValidate
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col gap-4"
    >
      <TitleDescriptionFields
        idPrefix="path"
        register={register}
        errors={errors}
      />
      <FormField id="path-difficulty" label="Difficulty">
        <Select id="path-difficulty" {...register("difficulty")}>
          {DIFFICULTIES.map((difficulty) => (
            <option key={difficulty} value={difficulty}>
              {difficulty.charAt(0).toUpperCase() + difficulty.slice(1)}
            </option>
          ))}
        </Select>
      </FormField>
      <StatusField id="path-status" registration={register("status")} />
      <FormActions
        submitLabel={submitLabel}
        isPending={isPending}
        onCancel={onCancel}
      />
    </form>
  );
}
