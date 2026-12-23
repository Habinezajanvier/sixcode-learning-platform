import { BookOpen, Code2, Layers, type LucideIcon } from "lucide-react";
import { Card } from "@/app/components/ui/card";
import { ErrorState } from "@/app/components/ui/error-state";
import { Section } from "@/app/components/ui/section";
import { Skeleton } from "@/app/components/ui/skeleton";
import { Typography } from "@/app/components/ui/typography";
import { useRecommendations } from "@/app/hooks/dashboard.hooks";
import { SampleDataBadge } from "./SampleDataBadge";

const ICONS: Record<RecommendationKind, LucideIcon> = {
  lesson: BookOpen,
  exercise: Code2,
  course: Layers,
};

// Sample rows carry made-up ids, so they are not links; link each by `kind` when
// the endpoint is integrated (a lesson link also needs its course id).
export function RecommendationsSection() {
  const { data, error, isPending, refetch } = useRecommendations();

  return (
    <Section title="Recommended next" action={<SampleDataBadge />}>
      {isPending ? (
        <Skeleton className="h-56 w-full rounded-xl" />
      ) : error ? (
        <ErrorState
          error={error}
          entity="list of recommendations"
          onRetry={refetch}
          className="py-10"
        />
      ) : (
        <Card className="gap-0 overflow-hidden py-0">
          <ul className="divide-y divide-border">
            {data.map((item) => {
              const Icon = ICONS[item.kind];
              return (
                <li key={item.id} className="flex gap-3 px-5 py-4">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
                    <Icon className="size-4" aria-hidden />
                  </span>
                  <div className="min-w-0 space-y-0.5">
                    <Typography variant="label" className="block">
                      {item.title}
                    </Typography>
                    <Typography variant="caption" className="block">
                      <span className="capitalize">{item.kind}</span> ·{" "}
                      {item.context}
                    </Typography>
                    <Typography
                      variant="small"
                      className="text-muted-foreground"
                    >
                      {item.reason}
                    </Typography>
                  </div>
                </li>
              );
            })}
          </ul>
        </Card>
      )}
    </Section>
  );
}
