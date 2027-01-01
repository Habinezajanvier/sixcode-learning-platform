import { FileCode2, RotateCcw } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/app/components/ui/badge";
import { Button } from "@/app/components/ui/button";
import { Card } from "@/app/components/ui/card";
import { CodeEditor } from "@/app/components/ui/code-editor";
import { tabListStyles, tabStyles } from "@/app/components/ui/tab-styles";
import { Typography } from "@/app/components/ui/typography";
import { cn } from "@/app/components/ui/utils";
import { CODE_SAMPLES, READONLY_SNIPPET } from "@/stubs/codeSamples";

const INITIAL_DRAFTS = Object.fromEntries(
  CODE_SAMPLES.map((sample) => [sample.file, sample.code]),
);

export function CodeEditorShowcase() {
  const [activeFile, setActiveFile] = useState(CODE_SAMPLES[0].file);
  const [drafts, setDrafts] = useState(INITIAL_DRAFTS);

  const active =
    CODE_SAMPLES.find((sample) => sample.file === activeFile) ??
    CODE_SAMPLES[0];
  const isDirty = drafts[active.file] !== active.code;

  return (
    <div className="space-y-6">
      <Card className="gap-0 overflow-hidden">
        <div className="flex items-center gap-2 border-b px-3">
          <div
            role="tablist"
            aria-label="Samples"
            className={tabListStyles({ inBar: true })}
          >
            {CODE_SAMPLES.map((sample) => (
              <button
                type="button"
                key={sample.file}
                role="tab"
                aria-selected={sample.file === active.file}
                className={cn(tabStyles(), "font-mono text-xs")}
                onClick={() => setActiveFile(sample.file)}
              >
                <FileCode2 />
                {sample.file}
              </button>
            ))}
          </div>
          <div className="ml-auto flex shrink-0 items-center gap-2">
            <Badge variant="outline">{active.label}</Badge>
            <Button
              size="sm"
              variant="neutral"
              disabled={!isDirty}
              onClick={() =>
                setDrafts((d) => ({ ...d, [active.file]: active.code }))
              }
            >
              <RotateCcw /> Reset
            </Button>
          </div>
        </div>
        <CodeEditor
          path={active.file}
          language={active.language}
          value={drafts[active.file]}
          onChange={(code) => setDrafts((d) => ({ ...d, [active.file]: code }))}
          aria-label={`Editor for ${active.file}`}
          height={360}
          className="rounded-none border-0"
        />
      </Card>

      <div className="space-y-2">
        <Typography variant="small" className="text-muted-foreground">
          Read-only — for lesson snippets learners should not edit.
        </Typography>
        <CodeEditor
          readOnly
          language="typescript"
          path="readonly-snippet.ts"
          defaultValue={READONLY_SNIPPET}
          aria-label="Read-only code sample"
          height={110}
        />
      </div>
    </div>
  );
}
