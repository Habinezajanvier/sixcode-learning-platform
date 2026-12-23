import { Loader2 } from "lucide-react";
import { cn } from "./utils";

interface SpinnerProps {
  className?: string;
  /**
   * Inside a labelled control (a busy button), hide the spinner from assistive
   * tech so the control keeps its name; mark the control `aria-busy` instead.
   */
  decorative?: boolean;
}

export function Spinner({ className, decorative = false }: SpinnerProps) {
  return (
    <Loader2
      aria-label={decorative ? undefined : "Loading"}
      aria-hidden={decorative || undefined}
      className={cn("size-4 animate-spin text-muted-foreground", className)}
    />
  );
}
