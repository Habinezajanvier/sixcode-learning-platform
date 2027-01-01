import type { UseFormRegisterReturn } from "react-hook-form";
import { Markdown } from "@/app/components/learning/markdown/Markdown";
import { FieldHint, Label } from "@/app/components/ui/label";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/app/components/ui/tabs";
import { Textarea } from "@/app/components/ui/textarea";

interface MarkdownFieldProps {
  id: string;
  label: string;
  value: string;
  registration: UseFormRegisterReturn;
  error?: string;
  hint?: string;
}

/** Markdown with a preview rendered as learners will read it (raw HTML is never shown). */
export function MarkdownField({
  id,
  label,
  value,
  registration,
  error,
  hint,
}: MarkdownFieldProps) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Tabs defaultValue="write">
        <TabsList aria-label={`${label} view`}>
          <TabsTrigger value="write">Write</TabsTrigger>
          <TabsTrigger value="preview">Preview</TabsTrigger>
        </TabsList>
        <TabsContent value="write">
          <Textarea
            id={id}
            rows={16}
            className="font-mono text-sm"
            aria-invalid={!!error}
            {...registration}
          />
        </TabsContent>
        <TabsContent value="preview">
          <div className="min-h-40 rounded-lg border px-4 py-3">
            {value.trim() ? (
              <Markdown content={value} />
            ) : (
              <p className="text-sm text-muted-foreground">
                Nothing to preview yet.
              </p>
            )}
          </div>
        </TabsContent>
      </Tabs>
      {error ? (
        <FieldHint variant="error">{error}</FieldHint>
      ) : (
        hint && <FieldHint>{hint}</FieldHint>
      )}
    </div>
  );
}
