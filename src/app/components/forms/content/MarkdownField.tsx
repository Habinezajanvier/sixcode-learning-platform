import { useRef, useState } from "react";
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
import { cn } from "@/app/components/ui/utils";
import { isApplePlatform } from "@/app/lib/keyboard";
import { formatTextarea, type MarkdownFormat } from "@/app/lib/markdownEditing";
import { MarkdownToolbar } from "./MarkdownToolbar";

const SHORTCUTS: Record<string, MarkdownFormat> = {
  b: "bold",
  i: "italic",
  e: "code",
  k: "link",
};

interface MarkdownFieldProps {
  id: string;
  label: string;
  value: string;
  registration: UseFormRegisterReturn;
  optional?: boolean;
  placeholder?: string;
  /** Starts the editor taller, for a form's main text. */
  tall?: boolean;
  error?: string;
  hint?: string;
}

/** Markdown with a preview rendered as learners will read it (raw HTML is never shown). */
export function MarkdownField({
  id,
  label,
  value,
  registration: { ref: register, ...field },
  optional,
  placeholder,
  tall,
  error,
  hint,
}: MarkdownFieldProps) {
  const [tab, setTab] = useState("write");
  const textarea = useRef<HTMLTextAreaElement | null>(null);

  const format = (kind: MarkdownFormat) => {
    if (textarea.current) formatTextarea(textarea.current, kind);
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    const mod = isApplePlatform() ? event.metaKey : event.ctrlKey;
    const kind = SHORTCUTS[event.key.toLowerCase()];
    if (!mod || event.shiftKey || event.altKey || !kind) return;
    event.preventDefault();
    format(kind);
  };

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id} optional={optional}>
        {label}
      </Label>
      <Tabs
        value={tab}
        onValueChange={setTab}
        className="gap-0 overflow-hidden rounded-lg border bg-card"
      >
        <div className="flex flex-wrap bg-muted/60">
          <TabsList look="boxed" aria-label={`${label} view`}>
            <TabsTrigger look="boxed" value="write">
              Write
            </TabsTrigger>
            <TabsTrigger look="boxed" value="preview">
              Preview
            </TabsTrigger>
          </TabsList>
          {tab === "write" && (
            <div className="flex grow items-center border-b px-2 max-sm:py-1 sm:grow-0">
              <MarkdownToolbar
                label={`${label} formatting`}
                onFormat={format}
              />
            </div>
          )}
        </div>
        <TabsContent value="write" className="p-2">
          <Textarea
            id={id}
            rows={6}
            placeholder={placeholder}
            className={cn(
              "resize-y rounded-md px-3 text-sm",
              tall ? "min-h-64" : "min-h-32",
            )}
            aria-invalid={!!error}
            onKeyDown={onKeyDown}
            {...field}
            ref={(element) => {
              textarea.current = element;
              register(element);
            }}
          />
        </TabsContent>
        <TabsContent value="preview" className="min-h-36 px-5 py-1">
          {value.trim() ? (
            <Markdown content={value} />
          ) : (
            <p className="my-4 text-sm text-muted-foreground">
              Nothing to preview yet.
            </p>
          )}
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
