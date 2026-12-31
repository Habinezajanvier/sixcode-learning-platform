import { NavLink } from "react-router";
import { HomeLogoLink } from "@/app/components/layout/HomeLogoLink";
import { ThemeToggle } from "@/app/components/layout/ThemeToggle";
import { UserMenu } from "@/app/components/layout/UserMenu";
import { cn } from "@/app/components/ui/utils";
import { learnPaths } from "@/app/lib/learning";

const LINKS = [
  // `end`: the dashboard is the prefix of every learning URL.
  { to: learnPaths.dashboard(), label: "Dashboard", end: true },
  { to: learnPaths.catalog(), label: "Learning paths", end: false },
  { to: learnPaths.exercises(), label: "Exercises", end: true },
  { to: learnPaths.contests(), label: "Contests", end: false },
  { to: learnPaths.progress(), label: "Progress", end: false },
];

export function LearnNav() {
  return (
    <nav className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-4 sm:gap-8 sm:px-6 lg:px-10">
        <HomeLogoLink />
        {/* Scrolls sideways on the narrowest phones rather than overflowing. */}
        <div className="flex min-w-0 items-center gap-5 overflow-x-auto sm:gap-8">
          {LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                cn(
                  "text-sm whitespace-nowrap transition-colors hover:text-foreground",
                  isActive ? "text-foreground" : "text-muted-foreground",
                )
              }
            >
              {link.label}
            </NavLink>
          ))}
        </div>
        <div className="ml-auto flex items-center gap-2">
          <ThemeToggle />
          <UserMenu />
        </div>
      </div>
    </nav>
  );
}
