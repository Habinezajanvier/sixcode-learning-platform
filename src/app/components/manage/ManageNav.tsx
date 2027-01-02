import { Link, useLocation } from "react-router";
import { tabListStyles, tabStyles } from "@/app/components/ui/tab-styles";
import { learnPaths } from "@/app/lib/learning";

// Content owns every other manage route (paths, courses, lessons).
const AREAS: { label: string; to?: () => string }[] = [
  { label: "Content" },
  { label: "Exercises", to: learnPaths.manageExercises },
  { label: "Execution profiles", to: learnPaths.executionProfiles },
  { label: "Assessment profiles", to: learnPaths.assessmentProfiles },
  { label: "Contests", to: learnPaths.manageContests },
];

/** Switches between the areas an academy user manages. */
export function ManageNav() {
  const { pathname } = useLocation();
  const area = AREAS.find(({ to }) => to && pathname.startsWith(to()))?.label;
  return (
    <nav aria-label="Manage" className={tabListStyles()}>
      {AREAS.map(({ label, to }) => {
        const active = (area ?? "Content") === label;
        return (
          <Link
            key={label}
            to={(to ?? learnPaths.manage)()}
            className={tabStyles()}
            aria-current={active ? "page" : undefined}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
