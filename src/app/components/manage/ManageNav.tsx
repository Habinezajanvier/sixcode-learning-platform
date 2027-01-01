import { NavLink, useLocation } from "react-router";
import { cn } from "@/app/components/ui/utils";
import { learnPaths } from "@/app/lib/learning";

const link = (active: boolean) =>
  cn(
    "rounded-lg px-3 py-1.5 text-sm font-medium transition-colors",
    active
      ? "bg-muted text-foreground"
      : "text-muted-foreground hover:text-foreground",
  );

/** Switches between the areas an academy user manages. */
export function ManageNav() {
  const { pathname } = useLocation();
  const profiles = pathname.startsWith(learnPaths.executionProfiles());
  return (
    <nav aria-label="Manage" className="flex flex-wrap gap-1 border-b pb-3">
      <NavLink
        to={learnPaths.manage()}
        className={link(!profiles)}
        aria-current={profiles ? undefined : "page"}
      >
        Content
      </NavLink>
      <NavLink
        to={learnPaths.executionProfiles()}
        className={link(profiles)}
        aria-current={profiles ? "page" : undefined}
      >
        Execution profiles
      </NavLink>
    </nav>
  );
}
