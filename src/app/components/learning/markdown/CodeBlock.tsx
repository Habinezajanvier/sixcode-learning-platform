import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { Button } from "@/app/components/ui/button";
import { cn } from "@/app/components/ui/utils";

interface CodeBlockProps {
  code: string;
  /** Shown in the caption. */
  language?: string;
  /** The copy button's name, for blocks that are not code. */
  copyLabel?: string;
  className?: string;
}

export function CodeBlock({
  code,
  language,
  copyLabel = "Copy code",
  className,
}: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard access can be refused; the code stays selectable by hand.
    }
  };

  return (
    <figure
      className={cn(
        "my-6 overflow-hidden rounded-xl border bg-muted/40",
        className,
      )}
    >
      <figcaption className="flex items-center justify-between border-b px-4 py-1.5">
        <span className="font-mono text-xs text-muted-foreground">
          {language ?? "code"}
        </span>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => void copy()}
          aria-label={copied ? "Copied" : copyLabel}
        >
          {copied ? <Check /> : <Copy />}
          <span aria-hidden>{copied ? "Copied" : "Copy"}</span>
        </Button>
      </figcaption>
      <pre className="overflow-x-auto p-4 font-mono text-sm leading-6">
        <code>{code}</code>
      </pre>
    </figure>
  );
}
