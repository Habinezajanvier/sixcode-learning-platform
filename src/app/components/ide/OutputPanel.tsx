import { AppWindow, ClipboardCheck, History, Terminal } from "lucide-react";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/app/components/ui/tabs";
import { cn } from "@/app/components/ui/utils";
import type { ExerciseSubmission } from "@/app/hooks/exerciseSubmission.hooks";
import type { WorkspaceRunner } from "@/app/hooks/workspaceRunner.hooks";
import type { SourceLocation } from "@/app/lib/execution/types";
import { languageLabel } from "@/app/lib/learning";

import { ConsoleOutput } from "./ConsoleOutput";
import { PreviewPane } from "./PreviewPane";
import { RunControls } from "./RunControls";
import { SubmissionHistory } from "./SubmissionHistory";
import { SubmissionResults } from "./SubmissionResults";

export type OutputTab = "preview" | "console" | "results" | "history";

interface OutputPanelProps {
  exerciseId: string;
  tab: OutputTab;
  onTabChange: (tab: OutputTab) => void;
  language?: IExerciseLanguage;
  runner: WorkspaceRunner;
  submission: ExerciseSubmission;
  filePaths: string[];
  onOpenLocation: (location: SourceLocation) => void;
  maxScore: number;
  className?: string;
}

/**
 * The run's preview and console, then the assessment results and past submissions:
 * what a run printed never mixes with how a submission was graded.
 */
export function OutputPanel({
  exerciseId,
  tab: requested,
  onTabChange,
  language,
  runner,
  submission,
  filePaths,
  onOpenLocation,
  maxScore,
  className,
}: OutputPanelProps) {
  const { hasPreview, previewRef } = runner;
  const tab = requested === "preview" && !hasPreview ? "console" : requested;
  const isRunTab = tab === "console" || tab === "preview";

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
          <RunControls runner={runner} onPreview={tab === "preview"} />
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
            phase={runner.phase}
            result={runner.result}
            ranPreview={runner.ranPlan?.mode === "preview"}
            isPreviewLive={runner.isPreviewLive}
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
          runner={runner}
          filePaths={filePaths}
          onOpenLocation={onOpenLocation}
        />
      </TabsContent>
      <TabsContent
        value="results"
        className="min-h-0 flex-1 overflow-y-auto rounded-none"
      >
        <SubmissionResults submission={submission} maxScore={maxScore} />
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
