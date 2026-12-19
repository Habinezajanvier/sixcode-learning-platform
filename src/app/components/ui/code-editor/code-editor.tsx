import { lazy, Suspense } from "react";
import { Skeleton } from "../skeleton";
import type { CodeEditorProps } from "../types/code-editor";
import { cn } from "../utils";

// Monaco is several MB; keep it out of the main bundle until an editor renders.
const MonacoEditor = lazy(() =>
  import("./monaco-editor").then((m) => ({ default: m.MonacoEditor })),
);

export function CodeEditor({ height = 320, ...props }: CodeEditorProps) {
  return (
    <Suspense
      fallback={
        <Skeleton
          className={cn("rounded-xl border", props.className)}
          style={{ height }}
        />
      }
    >
      <MonacoEditor height={height} {...props} />
    </Suspense>
  );
}
