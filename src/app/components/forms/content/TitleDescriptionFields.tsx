import type { FieldErrors, UseFormRegister } from "react-hook-form";
import { Input } from "@/app/components/ui/input";
import { FormField } from "@/app/components/ui/label";
import { Textarea } from "@/app/components/ui/textarea";

interface Named {
  title: string;
  description: string;
}

interface TitleDescriptionFieldsProps<T extends Named> {
  /** Prefixes the field ids, so two forms on a page don't clash. */
  idPrefix: string;
  register: UseFormRegister<T>;
  errors: FieldErrors<T>;
}

/** The title and description every kind of learning content has. */
export function TitleDescriptionFields<T extends Named>({
  idPrefix,
  register,
  errors,
}: TitleDescriptionFieldsProps<T>) {
  // Both fields exist on every form using this; the generic can't prove it.
  const reg = register as unknown as UseFormRegister<Named>;
  const errs = errors as FieldErrors<Named>;
  return (
    <>
      <FormField
        id={`${idPrefix}-title`}
        label="Title"
        required
        error={errs.title?.message}
      >
        <Input
          id={`${idPrefix}-title`}
          aria-invalid={!!errs.title}
          {...reg("title")}
        />
      </FormField>
      <FormField id={`${idPrefix}-description`} label="Description" optional>
        <Textarea
          id={`${idPrefix}-description`}
          rows={3}
          {...reg("description")}
        />
      </FormField>
    </>
  );
}
