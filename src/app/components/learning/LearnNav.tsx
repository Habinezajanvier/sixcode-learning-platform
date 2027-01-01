import { NavLink } from "react-router";
import { HomeLogoLink } from "@/app/components/layout/HomeLogoLink";
import { ThemeToggle } from "@/app/components/layout/ThemeToggle";
import { UserMenu } from "@/app/components/layout/UserMenu";
import { tabListStyles, tabStyles } from "@/app/components/ui/tab-styles";
import { cn } from "@/app/components/ui/utils";
import { learnPaths } from "@/app/lib/learning";

const LINKS = [
  // `end`: the dashboard is the prefix of every learning URL.
  { to: learnPaths.dashboard(), label: "Dashboard", end: true },
  { to: learnPaths.catalog(), label: "Learning paths", end: false },
  { to: learnPaths.exercises(), label: "Exercises", end: true },
  { to: learnPaths.contests(), label: "Contests", end: false },
];

export function LearnNav() {
  return (
    <nav className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-8 px-4 sm:px-6 md:h-16 md:flex-nowrap lg:px-10">
        <HomeLogoLink />
        {/* Its own row, edge to edge, below `md`; scrolls sideways on the narrowest phones. */}
        <div
          className={cn(
            tabListStyles({ inBar: true }),
            "order-last -mx-4 grow basis-full px-1 max-sm:gap-0 sm:-mx-6 sm:px-3.5 md:order-none md:mx-0 md:grow-0 md:basis-auto md:px-0",
          )}
        >
          {LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={cn(
                tabStyles(),
                "max-sm:grow max-sm:px-1.5 md:before:inset-y-3.5",
              )}
            >
              {link.label}
            </NavLink>
          ))}
        </div>
        <div className="ml-auto flex h-12 items-center gap-2">
          <ThemeToggle />
          <UserMenu />
        </div>
      </div>
    </nav>
  );
}
