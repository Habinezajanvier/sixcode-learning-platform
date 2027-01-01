import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { moduleSchema, type ModuleFormValues } from "@/app/lib/zod-schema";
import { FormActions } from "./FormActions";
import { TitleDescriptionFields } from "./TitleDescriptionFields";

interface ModuleFormProps {
  module?: IModule;
  submitLabel: string;
  isPending: boolean;
  onSubmit: (values: ModuleFormValues) => void;
  onCancel?: () => void;
}

export function ModuleForm({
  module,
  submitLabel,
  isPending,
  onSubmit,
  onCancel,
}: ModuleFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ModuleFormValues>({
    resolver: zodResolver(moduleSchema),
    defaultValues: {
      title: module?.title ?? "",
      description: module?.description ?? "",
    },
  });

  return (
    <form
      noValidate
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col gap-4"
    >
      <TitleDescriptionFields
        idPrefix="module"
        register={register}
        errors={errors}
      />
      <FormActions
        submitLabel={submitLabel}
        isPending={isPending}
        onCancel={onCancel}
      />
    </form>
  );
}
