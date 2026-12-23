import { ArrowRight } from "lucide-react";
import { Link } from "react-router";
import { PathCard } from "@/app/components/learning/PathCard";
import { Button } from "@/app/components/ui/button";
import { EmptyState } from "@/app/components/ui/empty-state";
import { ErrorState } from "@/app/components/ui/error-state";
import { Section } from "@/app/components/ui/section";
import { Skeleton } from "@/app/components/ui/skeleton";
import { useLearningPaths } from "@/app/hooks/learning.hooks";
import { useEnrollments } from "@/app/hooks/progress.hooks";
import { learnPaths } from "@/app/lib/learning";

const SHOWN = 4;
const QUERY: LearningPathQuery = { status: "published", limit: 12 };

export function AvailablePathsSection() {
  const paths = useLearningPaths(QUERY);
  const { data: enrollments } = useEnrollments();

  // Hide paths the learner is already on; a dropped path is available again.
  const joined = new Set(
    enrollments
      ?.filter((e) => e.status !== "dropped")
      .map((e) => e.learningPathId),
  );
  const available = paths.data?.data
    .filter((path) => !joined.has(path.id))
    .slice(0, SHOWN);

  return (
    <Section
      title="Explore learning paths"
      description="Published paths you haven't joined yet."
      action={
        <Button asChild variant="link" className="px-0">
          <Link to={learnPaths.catalog()}>
            Browse all
            <ArrowRight />
          </Link>
        </Button>
      }
    >
      {paths.isPending ? (
        <div className="grid gap-6 md:grid-cols-2">
          <Skeleton className="h-56 rounded-xl" />
          <Skeleton className="h-56 rounded-xl" />
        </div>
      ) : paths.error ? (
        <ErrorState
          error={paths.error}
          entity="list of paths"
          onRetry={paths.refetch}
          className="py-10"
        />
      ) : !available?.length ? (
        <EmptyState
          title="Nothing new to explore right now"
          description="You've joined every path shown here. Browse the full catalog for more."
          className="py-10"
        />
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {available.map((path) => (
            <PathCard key={path.id} path={path} />
          ))}
        </div>
      )}
    </Section>
  );
}
