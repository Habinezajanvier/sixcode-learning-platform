import { Link } from "react-router";
import { Route } from "lucide-react";
import { Button } from "@/app/components/ui/button";
import { EmptyState } from "@/app/components/ui/empty-state";
import { ErrorState } from "@/app/components/ui/error-state";
import { Section } from "@/app/components/ui/section";
import { Skeleton } from "@/app/components/ui/skeleton";
import { useEnrollments } from "@/app/hooks/progress.hooks";
import { learnPaths } from "@/app/lib/learning";
import { isEnrolled } from "@/app/lib/progress";
import { PathProgressCard } from "./PathProgressCard";

export function PathProgressSection() {
  const { data, error, isPending, refetch } = useEnrollments();
  const joined = data?.filter(isEnrolled) ?? [];

  return (
    <Section
      title="Learning paths"
      description="Open a course to see how far you are in each module."
    >
      {isPending ? (
        <Skeleton className="h-64 w-full rounded-xl" />
      ) : error ? (
        <ErrorState error={error} entity="learning paths" onRetry={refetch} />
      ) : joined.length === 0 ? (
        <EmptyState
          icon={Route}
          title="You haven't joined a path yet"
          description="Your progress shows up here once you enroll in a learning path."
          action={
            <Button asChild>
              <Link to={learnPaths.catalog()}>Browse learning paths</Link>
            </Button>
          }
        />
      ) : (
        <div className="space-y-6">
          {joined.map((enrollment) => (
            <PathProgressCard key={enrollment.id} enrollment={enrollment} />
          ))}
        </div>
      )}
    </Section>
  );
}
