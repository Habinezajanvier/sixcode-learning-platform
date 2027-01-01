import { useForm, useWatch } from "react-hook-form";
import { MarkdownField } from "@/app/components/forms/content/MarkdownField";

export function MarkdownShowcase() {
  const { register, control } = useForm({
    defaultValues: { text: "Solve **five** tasks in _one hour_." },
  });
  const text = useWatch({ control, name: "text" });
  return (
    <MarkdownField
      id="ds-markdown"
      label="Markdown"
      value={text}
      registration={register("text")}
      hint="Boxed tabs, with formatting buttons and shortcuts."
    />
  );
}
