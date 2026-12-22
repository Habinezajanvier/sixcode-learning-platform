import { ArrowLeft, FileQuestion } from "lucide-react";
import { Link } from "react-router";
import { Button } from "@/app/components/ui/button";
import { EmptyState } from "@/app/components/ui/empty-state";
import { isAppError } from "@/app/lib/api/axios";
import { learnPaths } from "@/app/lib/learning";

interface LoadErrorProps {
  error: unknown;
  /** What failed to load, e.g. "course". */
  entity: string;
}

export function LoadError({ error, entity }: LoadErrorProps) {
  const isMissing = isAppError(error) && error.statusCode === 404;

  return (
    <EmptyState
      icon={FileQuestion}
      title={
        isMissing
          ? `This ${entity} doesn't exist`
          : `Couldn't load this ${entity}`
      }
      description={
        isMissing
          ? "It may have been moved or removed."
          : "Check your connection and try again."
      }
      action={
        <Button asChild variant="neutral">
          <Link to={learnPaths.index()}>
            <ArrowLeft />
            All learning paths
          </Link>
        </Button>
      }
    />
  );
}
