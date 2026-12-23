import { ArrowRight } from "lucide-react";
import { Link } from "react-router";
import { Card, CardContent, CardFooter } from "@/app/components/ui/card";
import { Typography } from "@/app/components/ui/typography";
import { learnPaths } from "@/app/lib/learning";
import { DifficultyBadge } from "./DifficultyBadge";

export function PathCard({ path }: { path: ILearningPath }) {
  return (
    <Link to={learnPaths.path(path.id)} className="group rounded-xl">
      <Card className="h-full pt-6 transition-colors group-hover:border-brand/40">
        <CardContent className="flex-1 space-y-4">
          <DifficultyBadge difficulty={path.difficulty} />
          <Typography variant="h3">{path.title}</Typography>
          {path.description && (
            <Typography variant="small" className="text-muted-foreground">
              {path.description}
            </Typography>
          )}
        </CardContent>
        <CardFooter>
          <span className="inline-flex items-center gap-1.5 text-sm font-medium text-brand">
            View path
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </span>
        </CardFooter>
      </Card>
    </Link>
  );
}
