import type { CSSProperties, ReactNode } from "react";
import { ResizeHandle } from "@/app/components/ui/resize-handle";
import { cn } from "@/app/components/ui/utils";
import { usePanelSize } from "@/app/hooks/panelSize.hooks";
import type { IdePanel } from "./PanelSwitcher";

const INSTRUCTIONS_WIDTH = { initial: 400, min: 288, max: 720 };
const OUTPUT_HEIGHT = { initial: 224, min: 120, max: 640 };

interface WorkspaceLayoutProps {
  /** The one panel shown below `lg`; from `lg` up every panel shows. */
  panel: IdePanel;
  instructions: ReactNode;
  /** Left out for single-file exercises. */
  explorer?: ReactNode;
  editor: ReactNode;
  output: ReactNode;
}

/** Arranges the IDE's panels, with resizable instructions and output. */
export function WorkspaceLayout({
  panel,
  instructions,
  explorer,
  editor,
  output,
}: WorkspaceLayoutProps) {
  const [instructionsWidth, setInstructionsWidth] = usePanelSize(
    "ide:instructions-width",
    INSTRUCTIONS_WIDTH,
  );
  const [outputHeight, setOutputHeight] = usePanelSize(
    "ide:output-height",
    OUTPUT_HEIGHT,
  );

  return (
    <div
      className="flex min-h-0 flex-1"
      style={
        {
          "--instructions-width": `${instructionsWidth}px`,
          "--output-height": `${outputHeight}px`,
        } as CSSProperties
      }
    >
      <div
        className={cn(
          "min-w-0 flex-1 lg:flex lg:w-(--instructions-width) lg:max-w-[50%] lg:flex-none",
          panel === "instructions" ? "flex" : "hidden",
        )}
      >
        {instructions}
      </div>
      <ResizeHandle
        axis="x"
        label="Resize instructions"
        value={instructionsWidth}
        {...INSTRUCTIONS_WIDTH}
        onValueChange={setInstructionsWidth}
        className="hidden lg:block"
      />

      {explorer && (
        <div className="hidden w-52 shrink-0 border-r lg:flex">{explorer}</div>
      )}

      <div
        className={cn(
          "min-h-0 min-w-0 flex-1 flex-col lg:flex",
          panel === "instructions" ? "hidden" : "flex",
        )}
      >
        <div
          className={cn(
            "min-h-0 flex-1 flex-col lg:flex",
            panel === "code" ? "flex" : "hidden",
          )}
        >
          {editor}
        </div>
        <ResizeHandle
          axis="y"
          reverse
          label="Resize output"
          value={outputHeight}
          {...OUTPUT_HEIGHT}
          onValueChange={setOutputHeight}
          className="hidden lg:block"
        />
        <div
          className={cn(
            "min-h-0 flex-col lg:flex lg:h-(--output-height) lg:max-h-[70%] lg:flex-none",
            panel === "output" ? "flex flex-1" : "hidden",
          )}
        >
          {output}
        </div>
      </div>
    </div>
  );
}
