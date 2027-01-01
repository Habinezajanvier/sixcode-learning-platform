import { Link, useLocation } from "react-router";
import { cn } from "@/app/components/ui/utils";
import { learnPaths } from "@/app/lib/learning";

const link = (active: boolean) =>
  cn(
    "rounded-lg px-3 py-1.5 text-sm font-medium transition-colors",
    active
      ? "bg-muted text-foreground"
      : "text-muted-foreground hover:text-foreground",
  );

// Content owns every other manage route (paths, courses, lessons, exercises).
const AREAS: { label: string; to?: () => string }[] = [
  { label: "Content" },
  { label: "Execution profiles", to: learnPaths.executionProfiles },
  { label: "Assessment profiles", to: learnPaths.assessmentProfiles },
  { label: "Contests", to: learnPaths.manageContests },
];

/** Switches between the areas an academy user manages. */
export function ManageNav() {
  const { pathname } = useLocation();
  const area = AREAS.find(({ to }) => to && pathname.startsWith(to()))?.label;
  return (
    <nav aria-label="Manage" className="flex flex-wrap gap-1 border-b pb-3">
      {AREAS.map(({ label, to }) => {
        const active = (area ?? "Content") === label;
        return (
          <Link
            key={label}
            to={(to ?? learnPaths.manage)()}
            className={link(active)}
            aria-current={active ? "page" : undefined}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
