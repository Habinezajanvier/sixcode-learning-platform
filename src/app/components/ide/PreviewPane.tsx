import type { Ref } from "react";
import type { RunPhase } from "@/app/lib/execution/status";
import type { RunResult, RunStatus } from "@/app/lib/execution/types";

const SETTLED: Partial<Record<RunStatus, string>> = {
  "compile-error": "Your code didn't compile. The Console shows why.",
  "timed-out":
    "The page didn't finish loading in time, so it was stopped. The Console shows more.",
  stopped: "The page was stopped. Run again to bring it back.",
  unavailable: "The runner couldn't start. The Console shows why.",
};

interface PreviewPaneProps {
  ref: Ref<HTMLDivElement>;
  phase: RunPhase;
  result: RunResult | null;
  /** The last run rendered a page, whether or not it is still running. */
  ranPreview: boolean;
  isPreviewLive: boolean;
}

export function PreviewPane({
  ref,
  phase,
  result,
  ranPreview,
  isPreviewLive,
}: PreviewPaneProps) {
  const message =
    phase === "compiling"
      ? "Building your page…"
      : isPreviewLive
        ? null
        : result && ranPreview
          ? (SETTLED[result.status] ?? null)
          : "Press Run to see your page here.";

  return (
    <div className="relative size-full">
      {/* The sandbox iframe is attached here, outside React's tree. */}
      <div ref={ref} className="size-full" />
      {message && (
        <p className="absolute inset-0 bg-background px-4 py-3 font-mono text-[13px] text-muted-foreground">
          {message}
        </p>
      )}
    </div>
  );
}
