import { ClipboardCheck, History, Terminal, Trash2 } from "lucide-react";
import { Button } from "@/app/components/ui/button";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/app/components/ui/tabs";
import { Typography } from "@/app/components/ui/typography";
import { cn } from "@/app/components/ui/utils";
import type { RunResult } from "@/app/lib/codeRunner";
import { languageLabel } from "@/app/lib/learning";
import { AssessmentResults } from "./AssessmentResults";
import { ConsoleOutput } from "./ConsoleOutput";
import { SubmissionHistory } from "./SubmissionHistory";

export type OutputTab = "console" | "results" | "history";

interface OutputPanelProps {
  exerciseId: string;
  tab: OutputTab;
  onTabChange: (tab: OutputTab) => void;
  language?: IExerciseLanguage;
  canRun: boolean;
  result: RunResult | null;
  onClear: () => void;
  maxScore: number;
  className?: string;
}

/** Run's output, the assessment results and past submissions, each in its own tab. */
export function OutputPanel({
  exerciseId,
  tab,
  onTabChange,
  language,
  canRun,
  result,
  onClear,
  maxScore,
  className,
}: OutputPanelProps) {
  return (
    <Tabs
      value={tab}
      onValueChange={(value) => onTabChange(value as OutputTab)}
      className={cn("flex-col gap-0", className)}
    >
      <div className="flex h-11 shrink-0 items-center gap-2 border-b px-2">
        <TabsList aria-label="Output">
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
        {tab === "console" && (
          <>
            {result && (
              <Typography variant="caption" className="truncate font-mono">
                finished in {result.durationMs} ms
              </Typography>
            )}
            <Button
              variant="ghost"
              size="icon"
              className="ml-auto size-7"
              aria-label="Clear console"
              disabled={!result}
              onClick={onClear}
            >
              <Trash2 className="size-3.5" />
            </Button>
          </>
        )}
      </div>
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
          result={result}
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
