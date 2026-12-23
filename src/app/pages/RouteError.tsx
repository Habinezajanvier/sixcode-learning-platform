import { FileQuestion, Home, RotateCw, TriangleAlert } from "lucide-react";
import { isRouteErrorResponse, Link, useRouteError } from "react-router";
import { Button } from "@/app/components/ui/button";
import { EmptyState } from "@/app/components/ui/empty-state";
import { Typography } from "@/app/components/ui/typography";

// A deploy replaces hashed chunks, so a tab opened before it fails to lazy-load a page.
const STALE_CHUNK =
  /dynamically imported module|Importing a module script failed|error loading dynamically/i;

const isStaleChunk = (error: unknown) =>
  error instanceof Error && STALE_CHUNK.test(error.message);

/**
 * Route `ErrorBoundary`: replaces a page that threw while rendering or loading, inside
 * whichever layout is still standing. Query failures never reach it — pages render
 * those inline with `<ErrorState>`.
 */
export function RouteError() {
  const error = useRouteError();

  if (isRouteErrorResponse(error) && error.status === 404) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center p-6">
        <EmptyState
          role="alert"
          icon={FileQuestion}
          title="This page doesn't exist"
          description="It may have been moved or removed."
          className="w-full max-w-xl"
          action={
            <Button asChild variant="neutral">
              <Link to="/">
                <Home />
                Back to home
              </Link>
            </Button>
          }
        />
      </div>
    );
  }

  const stale = isStaleChunk(error);

  return (
    <div className="flex min-h-[60vh] items-center justify-center p-6">
      <EmptyState
        role="alert"
        icon={TriangleAlert}
        title={stale ? "A new version is available" : "Something went wrong"}
        description={
          stale
            ? "Reload the page to get the latest version. Your exercise drafts are saved in this browser."
            : "This page hit an unexpected error. Reloading usually fixes it."
        }
        className="w-full max-w-xl"
        action={
          <div className="flex flex-col items-center gap-4">
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button onClick={() => window.location.reload()}>
                <RotateCw />
                Reload page
              </Button>
              <Button asChild variant="neutral">
                <Link to="/">
                  <Home />
                  Back to home
                </Link>
              </Button>
            </div>
            {import.meta.env.DEV && error instanceof Error && (
              <Typography variant="code" className="max-w-md break-all">
                {error.message}
              </Typography>
            )}
          </div>
        }
      />
    </div>
  );
}
