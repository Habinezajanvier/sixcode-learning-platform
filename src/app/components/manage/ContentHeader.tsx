import { Link } from "react-router";
import { Breadcrumbs } from "@/app/components/ui/breadcrumbs";
import { Button } from "@/app/components/ui/button";
import { Typography } from "@/app/components/ui/typography";

interface ContentHeaderProps {
  crumbs: { label: string; to?: string }[];
  title: string;
  description?: string | null;
  /** Status badge and other facts beside the title. */
  badges?: React.ReactNode;
  /** Where learners see it; absent for what they never open directly. */
  learnerUrl?: string;
  actions: React.ReactNode;
}

/** The heading of an editing screen: where it sits, what it is, and what can be done. */
export function ContentHeader({
  crumbs,
  title,
  description,
  badges,
  learnerUrl,
  actions,
}: ContentHeaderProps) {
  return (
    <div className="space-y-4">
      <Breadcrumbs items={crumbs} />
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="max-w-2xl space-y-2">
          <div className="flex flex-wrap items-center gap-2">{badges}</div>
          <Typography variant="h1">{title}</Typography>
          {description && <Typography variant="lead">{description}</Typography>}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {learnerUrl && (
            <Button asChild variant="neutral" size="sm">
              <Link to={learnerUrl}>View as learner</Link>
            </Button>
          )}
          {actions}
        </div>
      </div>
    </div>
  );
}
