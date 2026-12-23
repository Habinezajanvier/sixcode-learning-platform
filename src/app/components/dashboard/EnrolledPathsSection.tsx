import { Route } from "lucide-react";
import { Link } from "react-router";
import { Button } from "@/app/components/ui/button";
import { EmptyState } from "@/app/components/ui/empty-state";
import { ErrorState } from "@/app/components/ui/error-state";
import { Section } from "@/app/components/ui/section";
import { Skeleton } from "@/app/components/ui/skeleton";
import { useEnrollments } from "@/app/hooks/progress.hooks";
import { learnPaths } from "@/app/lib/learning";
import { EnrolledPathCard } from "./EnrolledPathCard";

export function EnrolledPathsSection() {
  const { data, error, isPending, refetch } = useEnrollments();
  const enrollments = data?.filter((e) => e.status !== "dropped");

  return (
    <Section
      title="Continue learning"
      description="Your learning paths, most recently active first."
    >
      {isPending ? (
        <div className="grid gap-4 md:grid-cols-2">
          <Skeleton className="h-48 rounded-xl" />
          <Skeleton className="h-48 rounded-xl" />
        </div>
      ) : error ? (
        <ErrorState
          error={error}
          entity="list of paths"
          onRetry={refetch}
          className="py-10"
        />
      ) : !enrollments?.length ? (
        <EmptyState
          icon={Route}
          title="You haven't joined a learning path yet"
          description="Pick a path to get a structured route from first steps to job-ready skills."
          action={
            <Button asChild>
              <Link to={learnPaths.catalog()}>Browse learning paths</Link>
            </Button>
          }
          className="py-10"
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {enrollments.map((enrollment) => (
            <EnrolledPathCard key={enrollment.id} enrollment={enrollment} />
          ))}
        </div>
      )}
    </Section>
  );
}
