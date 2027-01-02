import { useState } from "react";
import { Send } from "lucide-react";
import { Button } from "@/app/components/ui/button";
import { Spinner } from "@/app/components/ui/spinner";
import { StatusBadge } from "@/app/components/ui/status-badge";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/app/components/ui/tabs";
import { Typography } from "@/app/components/ui/typography";
import { useSampleSubmission } from "@/app/hooks/samplePreview.hooks";
import { assessmentStatus } from "@/app/lib/assessment";
import { PreviewEditor } from "./PreviewEditor";
import { PreviewResults } from "./PreviewResults";
import { SAMPLE_ATTEMPTS, SAMPLE_EXERCISE } from "./sampleExercise";

/** A working picture of the exercise workspace on sample data; it executes nothing. */
export function WorkspacePreview() {
  const [attemptId, setAttemptId] = useState("2");
  const { assessing, submit, cancel } = useSampleSubmission();
  const attempt = SAMPLE_ATTEMPTS.find(({ id }) => id === attemptId)!;
  const status = assessmentStatus({
    status: assessing ? "pending" : "completed",
    passed: attempt.passed,
  });

  return (
    <figure>
      <div
        role="group"
        aria-label="Sample coding workspace"
        className="overflow-hidden rounded-2xl border bg-card text-left shadow-2xl"
      >
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 border-b px-4 py-3">
          <div className="min-w-0 flex-1 basis-72">
            <Typography variant="label" as="h2" className="font-sans">
              {SAMPLE_EXERCISE.title}
            </Typography>
            <Typography variant="caption" as="p">
              {SAMPLE_EXERCISE.task}
            </Typography>
          </div>
          <div className="flex items-center gap-3">
            <span role="status" className="flex">
              <StatusBadge tone={status.tone} label={status.label} />
            </span>
            <Button
              size="sm"
              onClick={submit}
              disabled={assessing}
              aria-busy={assessing}
            >
              {assessing ? (
                <Spinner decorative className="text-current" />
              ) : (
                <Send />
              )}
              Submit
            </Button>
          </div>
        </div>

        <div className="grid lg:h-88 lg:grid-cols-[1.15fr_1fr]">
          <PreviewEditor files={attempt.files} />
          <Tabs
            value={attemptId}
            onValueChange={(id) => {
              cancel();
              setAttemptId(id);
            }}
            className="min-h-0 min-w-0 gap-0 border-t lg:border-t-0 lg:border-l"
          >
            <div className="flex h-11 shrink-0 items-center border-b px-2">
              <TabsList inBar aria-label="Sample attempts">
                {SAMPLE_ATTEMPTS.map(({ id, label }) => (
                  <TabsTrigger key={id} value={id}>
                    {label}
                  </TabsTrigger>
                ))}
              </TabsList>
            </div>
            {SAMPLE_ATTEMPTS.map((sample) => (
              <TabsContent
                key={sample.id}
                value={sample.id}
                className="min-h-0 flex-1 overflow-y-auto rounded-none focus-visible:ring-inset"
              >
                <PreviewResults attempt={sample} assessing={assessing} />
              </TabsContent>
            ))}
          </Tabs>
        </div>
      </div>
      <Typography
        variant="caption"
        as="figcaption"
        className="mt-4 block text-center"
      >
        A sample exercise with stored results. Compare the two attempts to see
        what the feedback caught.
      </Typography>
    </figure>
  );
}
