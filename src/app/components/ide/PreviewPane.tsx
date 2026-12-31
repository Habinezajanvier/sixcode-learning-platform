import type { Ref } from "react";
import type { RunResult } from "@/app/lib/execution/types";

interface PreviewPaneProps {
  ref: Ref<HTMLDivElement>;
  /** A preview sandbox is attached to the container. */
  isLive: boolean;
  result: RunResult | null;
}

export function PreviewPane({ ref, isLive, result }: PreviewPaneProps) {
  const message =
    result?.status === "compile-error"
      ? "Your code didn't compile. The Console shows why."
      : !isLive
        ? "Press Run to see your page here."
        : null;

  return (
    <div className="relative size-full">
      {/* The sandbox iframe is attached here, outside React's tree. */}
      <div ref={ref} className="size-full" />
      {message && (
        <p className="absolute inset-0 px-4 py-3 font-mono text-[13px] text-muted-foreground">
          {message}
        </p>
      )}
    </div>
  );
}
