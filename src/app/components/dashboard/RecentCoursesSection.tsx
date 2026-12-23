import { CompletionMeter } from "@/app/components/learning/CompletionMeter";
import { Card, CardContent } from "@/app/components/ui/card";
import { ErrorState } from "@/app/components/ui/error-state";
import { Section } from "@/app/components/ui/section";
import { Skeleton } from "@/app/components/ui/skeleton";
import { Typography } from "@/app/components/ui/typography";
import { useRecentCourses } from "@/app/hooks/dashboard.hooks";
import { timeAgo } from "@/app/lib/format";
import { SampleDataBadge } from "./SampleDataBadge";

// Sample rows carry made-up ids, so they are not links; wrap each card in a Link
// to learnPaths.course(course.id) when the endpoint is integrated.
export function RecentCoursesSection() {
  const { data, error, isPending, refetch } = useRecentCourses();

  return (
    <Section title="Recently accessed courses" action={<SampleDataBadge />}>
      {isPending ? (
        <Skeleton className="h-64 w-full rounded-xl" />
      ) : error ? (
        <ErrorState
          error={error}
          entity="list of courses"
          onRetry={refetch}
          className="py-10"
        />
      ) : (
        <div className="space-y-3">
          {data.map((recent) => (
            <Card key={recent.course.id} className="py-5">
              <CardContent className="space-y-3">
                <div className="space-y-0.5">
                  <Typography variant="label" className="block">
                    {recent.course.title}
                  </Typography>
                  <Typography variant="caption">
                    {recent.learningPath.title} · opened{" "}
                    {timeAgo(recent.lastAccessedAt)}
                  </Typography>
                </div>
                <CompletionMeter progress={recent.progress} />
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </Section>
  );
}
