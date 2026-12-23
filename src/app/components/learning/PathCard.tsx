import { ArrowRight } from "lucide-react";
import { Link } from "react-router";
import { StatusBadge } from "@/app/components/ui/status-badge";
import { Card, CardContent, CardFooter } from "@/app/components/ui/card";
import { Typography } from "@/app/components/ui/typography";
import { learnPaths } from "@/app/lib/learning";
import { enrollmentStatus, isEnrolled } from "@/app/lib/progress";
import { DifficultyBadge } from "./DifficultyBadge";

interface PathCardProps {
  path: ILearningPath;
  /** The learner's enrollment in this path, once enrollments have loaded. */
  enrollment?: IEnrollment;
}

export function PathCard({ path, enrollment }: PathCardProps) {
  const joined = isEnrolled(enrollment);

  return (
    <Link to={learnPaths.path(path.id)} className="group rounded-xl">
      <Card className="h-full pt-6 transition-colors group-hover:border-brand/40">
        <CardContent className="flex-1 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <DifficultyBadge difficulty={path.difficulty} />
            {joined && <StatusBadge {...enrollmentStatus(enrollment)} />}
          </div>
          <Typography variant="h3">{path.title}</Typography>
          {path.description && (
            <Typography variant="small" className="text-muted-foreground">
              {path.description}
            </Typography>
          )}
        </CardContent>
        <CardFooter>
          <span className="inline-flex items-center gap-1.5 text-sm font-medium text-brand">
            {joined ? "Continue path" : "View path"}
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </span>
        </CardFooter>
      </Card>
    </Link>
  );
}
