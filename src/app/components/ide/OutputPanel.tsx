import type { Ref } from "react";
import {
  AppWindow,
  ClipboardCheck,
  History,
  Square,
  Terminal,
  Trash2,
} from "lucide-react";
import { Button } from "@/app/components/ui/button";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/app/components/ui/tabs";
import { Typography } from "@/app/components/ui/typography";
import { cn } from "@/app/components/ui/utils";
import type { RunPhase } from "@/app/hooks/codeRunner.hooks";
import type { ConsoleLine, RunResult } from "@/app/lib/execution/types";
import { languageLabel } from "@/app/lib/learning";
import { AssessmentResults } from "./AssessmentResults";
import { ConsoleOutput } from "./ConsoleOutput";
import { PreviewPane } from "./PreviewPane";
import { SubmissionHistory } from "./SubmissionHistory";

export type OutputTab = "preview" | "console" | "results" | "history";

interface OutputPanelProps {
  exerciseId: string;
  tab: OutputTab;
  onTabChange: (tab: OutputTab) => void;
  language?: IExerciseLanguage;
  canRun: boolean;
  /** The workspace renders a page, so a Preview tab is offered. */
  hasPreview: boolean;
  previewRef: Ref<HTMLDivElement>;
  /** A run's page is in the preview. */
  isPreviewLive: boolean;
  phase: RunPhase;
  preparingLabel?: string;
  lines: ConsoleLine[];
  result: RunResult | null;
  onStop: () => void;
  onClear: () => void;
  maxScore: number;
  className?: string;
}

/** Run's preview and console, the assessment results and past submissions, each in its own tab. */
export function OutputPanel({
  exerciseId,
  tab,
  onTabChange,
  language,
  canRun,
  hasPreview,
  previewRef,
  isPreviewLive,
  phase,
  preparingLabel,
  lines,
  result,
  onStop,
  onClear,
  maxScore,
  className,
}: OutputPanelProps) {
  const isRunTab = tab === "console" || tab === "preview";
  const hasOutput = phase !== "idle" || !!result || lines.length > 0;

  return (
    <Tabs
      value={tab}
      onValueChange={(value) => onTabChange(value as OutputTab)}
      className={cn("flex-col gap-0", className)}
    >
      <div className="flex h-11 shrink-0 items-center gap-2 border-b px-2">
        <TabsList aria-label="Output">
          {hasPreview && (
            <TabsTrigger value="preview">
              <AppWindow />
              Preview
            </TabsTrigger>
          )}
          <TabsTrigger value="console">
            <Terminal />
            Console
          </TabsTrigger>
          <TabsTrigger value="results">
            <ClipboardCheck />
            Results
          </TabsTrigger>
          <TabsTrigger value="history">
            <History />
            History
          </TabsTrigger>
        </TabsList>
        {isRunTab && (
          <>
            {result &&
              result.status !== "compile-error" &&
              result.status !== "unavailable" && (
                <Typography
                  variant="caption"
                  className="hidden truncate font-mono sm:block"
                >
                  {hasPreview ? "loaded" : "finished"} in {result.durationMs} ms
                </Typography>
              )}
            <div className="ml-auto flex gap-1">
              {phase === "running" && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-7"
                  aria-label="Stop"
                  onClick={onStop}
                >
                  <Square className="size-3.5" />
                </Button>
              )}
              <Button
                variant="ghost"
                size="icon"
                className="size-7"
                aria-label="Clear output"
                disabled={!hasOutput}
                onClick={onClear}
              >
                <Trash2 className="size-3.5" />
              </Button>
            </div>
          </>
        )}
      </div>
      {hasPreview && (
        <TabsContent
          value="preview"
          forceMount
          className="min-h-0 flex-1 rounded-none data-[state=inactive]:hidden"
        >
          <PreviewPane
            ref={previewRef}
            isLive={isPreviewLive}
            result={result}
          />
        </TabsContent>
      )}
      <TabsContent value="console" className="min-h-0 flex-1 rounded-none">
        <ConsoleOutput
          languageName={
            language
              ? languageLabel(
                  language.executionProfile.language,
                  language.executionProfile.languageVersion,
                )
              : "This exercise"
          }
          canRun={canRun}
          phase={phase}
          lines={lines}
          result={result}
          isPreview={hasPreview}
          preparingLabel={preparingLabel}
        />
      </TabsContent>
      <TabsContent
        value="results"
        className="min-h-0 flex-1 overflow-y-auto rounded-none"
      >
        <AssessmentResults maxScore={maxScore} />
      </TabsContent>
      <TabsContent
        value="history"
        className="min-h-0 flex-1 overflow-y-auto rounded-none"
      >
        <SubmissionHistory exerciseId={exerciseId} />
      </TabsContent>
    </Tabs>
  );
}
