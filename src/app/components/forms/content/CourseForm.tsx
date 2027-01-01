import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { courseSchema, type CourseFormValues } from "@/app/lib/zod-schema";
import { FormActions } from "./FormActions";
import { StatusField } from "./StatusField";
import { TitleDescriptionFields } from "./TitleDescriptionFields";

interface CourseFormProps {
  course?: ICourse;
  submitLabel: string;
  isPending: boolean;
  onSubmit: (values: CourseFormValues) => void;
  onCancel?: () => void;
}

export function CourseForm({
  course,
  submitLabel,
  isPending,
  onSubmit,
  onCancel,
}: CourseFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CourseFormValues>({
    resolver: zodResolver(courseSchema),
    defaultValues: {
      title: course?.title ?? "",
      description: course?.description ?? "",
      status: course?.status ?? "draft",
    },
  });

  return (
    <form
      noValidate
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col gap-4"
    >
      <TitleDescriptionFields
        idPrefix="course"
        register={register}
        errors={errors}
      />
      <StatusField id="course-status" registration={register("status")} />
      <FormActions
        submitLabel={submitLabel}
        isPending={isPending}
        onCancel={onCancel}
      />
    </form>
  );
}
