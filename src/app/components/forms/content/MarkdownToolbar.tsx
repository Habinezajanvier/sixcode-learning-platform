import { Fragment, useState } from "react";
import {
  Bold,
  Code,
  Heading,
  Italic,
  Link,
  List,
  ListOrdered,
  ListTodo,
  TextQuote,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/app/components/ui/button";
import { shortcutKeys } from "@/app/lib/keyboard";
import type { MarkdownFormat } from "@/app/lib/markdownEditing";

interface Tool {
  format: MarkdownFormat;
  label: string;
  icon: LucideIcon;
  key?: string;
  startsGroup?: boolean;
}

const TOOLS: Tool[] = [
  { format: "heading", label: "Heading", icon: Heading },
  { format: "bold", label: "Bold", icon: Bold, key: "B" },
  { format: "italic", label: "Italic", icon: Italic, key: "I" },
  { format: "quote", label: "Quote", icon: TextQuote },
  { format: "code", label: "Code", icon: Code, key: "E" },
  { format: "link", label: "Link", icon: Link, key: "K" },
  {
    format: "ordered",
    label: "Numbered list",
    icon: ListOrdered,
    startsGroup: true,
  },
  { format: "bullets", label: "Bulleted list", icon: List },
  { format: "tasks", label: "Task list", icon: ListTodo },
];

const STEPS: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1 };

interface MarkdownToolbarProps {
  label: string;
  onFormat: (format: MarkdownFormat) => void;
}

/** Formatting buttons: one tab stop, with arrow keys moving between them. */
export function MarkdownToolbar({ label, onFormat }: MarkdownToolbarProps) {
  const [current, setCurrent] = useState(0);

  const move = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const step = STEPS[event.key];
    if (!step) return;
    event.preventDefault();
    const next = (current + step + TOOLS.length) % TOOLS.length;
    setCurrent(next);
    event.currentTarget.querySelectorAll("button")[next]?.focus();
  };

  return (
    <div
      role="toolbar"
      aria-label={label}
      onKeyDown={move}
      className="flex items-center gap-0.5"
    >
      {TOOLS.map(({ format, label: name, icon: Icon, key, startsGroup }, i) => (
        <Fragment key={format}>
          {startsGroup && (
            <span aria-hidden className="mx-1.5 h-4 w-px shrink-0 bg-border" />
          )}
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-8 rounded-md text-muted-foreground"
            aria-label={name}
            title={
              key ? `${name} (${shortcutKeys(["Mod", key]).join("+")})` : name
            }
            tabIndex={i === current ? 0 : -1}
            onFocus={() => setCurrent(i)}
            onClick={() => onFormat(format)}
          >
            <Icon />
          </Button>
        </Fragment>
      ))}
    </div>
  );
}
