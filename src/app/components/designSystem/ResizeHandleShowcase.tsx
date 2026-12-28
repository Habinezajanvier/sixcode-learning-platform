import { useState } from "react";
import { ResizeHandle } from "@/app/components/ui/resize-handle";
import { Typography } from "@/app/components/ui/typography";

const WIDTH = { min: 120, max: 480 };

export function ResizeHandleShowcase() {
  const [width, setWidth] = useState(240);

  return (
    <div className="flex h-40 overflow-hidden rounded-xl border">
      <div className="shrink-0 bg-muted/40 p-4" style={{ width }}>
        <Typography variant="caption">{width}px</Typography>
      </div>
      <ResizeHandle
        axis="x"
        label="Resize sidebar"
        value={width}
        {...WIDTH}
        onValueChange={setWidth}
      />
      <div className="min-w-0 flex-1 p-4">
        <Typography variant="small" className="text-muted-foreground">
          Drag the divider, or focus it and use the arrow keys.
        </Typography>
      </div>
    </div>
  );
}
