import { ArrowLeft } from "lucide-react";
import { Link } from "react-router";
import { Button } from "@/app/components/ui/button";
import { ErrorState } from "@/app/components/ui/error-state";
import { learnPaths } from "@/app/lib/learning";

interface LoadErrorProps {
  error: unknown;
  /** What failed to load, e.g. "course". */
  entity: string;
  onRetry?: () => void;
}

/** `<ErrorState>` with the way back to the catalog every learning page offers. */
export function LoadError({ error, entity, onRetry }: LoadErrorProps) {
  return (
    <ErrorState
      error={error}
      entity={entity}
      onRetry={onRetry}
      action={
        <Button asChild variant="neutral">
          <Link to={learnPaths.catalog()}>
            <ArrowLeft />
            All learning paths
          </Link>
        </Button>
      }
    />
  );
}
