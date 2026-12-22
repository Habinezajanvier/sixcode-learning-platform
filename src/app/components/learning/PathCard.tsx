import { ArrowRight, BookOpen, Clock } from "lucide-react";
import { Link } from "react-router";
import { Badge } from "@/app/components/ui/badge";
import { Card, CardContent, CardFooter } from "@/app/components/ui/card";
import { Typography } from "@/app/components/ui/typography";
import { learnPaths, pluralize } from "@/app/lib/learning";
import { CompletionMeter } from "./CompletionMeter";
import { DifficultyBadge } from "./DifficultyBadge";
import { MetaItem } from "./MetaItem";

export function PathCard({ path }: { path: ILearningPathSummary }) {
  return (
    <Link to={learnPaths.path(path.slug)} className="group rounded-xl">
      <Card className="h-full pt-6 transition-colors group-hover:border-brand/40">
        <CardContent className="flex-1 space-y-4">
          <div className="flex flex-wrap gap-2">
            <DifficultyBadge difficulty={path.difficulty} />
            {path.tags.map((tag) => (
              <Badge key={tag} variant="outline">
                {tag}
              </Badge>
            ))}
          </div>
          <Typography variant="h3">{path.title}</Typography>
          <Typography variant="small" className="text-muted-foreground">
            {path.summary}
          </Typography>
          <div className="flex flex-wrap gap-4">
            <MetaItem icon={BookOpen}>
              {pluralize(path.courseCount, "course")}
            </MetaItem>
            <MetaItem icon={Clock}>{path.estimatedHours} hours</MetaItem>
          </div>
        </CardContent>
        <CardFooter className="flex-col items-stretch gap-4">
          <CompletionMeter
            completed={path.completedLessonCount}
            total={path.lessonCount}
          />
          <span className="inline-flex items-center gap-1.5 text-sm font-medium text-brand">
            {path.completedLessonCount > 0 ? "Continue path" : "Start path"}
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </span>
        </CardFooter>
      </Card>
    </Link>
  );
}
