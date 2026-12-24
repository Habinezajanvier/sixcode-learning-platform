import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { Button } from "@/app/components/ui/button";

interface CodeBlockProps {
  code: string;
  language?: string;
}

export function CodeBlock({ code, language }: CodeBlockProps) {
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
    <figure className="my-6 overflow-hidden rounded-xl border bg-muted/40">
      <figcaption className="flex items-center justify-between border-b px-4 py-1.5">
        <span className="font-mono text-xs text-muted-foreground">
          {language ?? "code"}
        </span>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => void copy()}
          aria-label={copied ? "Copied" : "Copy code"}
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
