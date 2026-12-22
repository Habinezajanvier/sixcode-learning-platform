import { NavLink } from "react-router";
import { HomeLogoLink } from "@/app/components/layout/HomeLogoLink";
import { ThemeToggle } from "@/app/components/layout/ThemeToggle";
import { UserMenu } from "@/app/components/layout/UserMenu";
import { cn } from "@/app/components/ui/utils";
import { learnPaths } from "@/app/lib/learning";

export function LearnNav() {
  return (
    <nav className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-8 px-4 sm:px-6 lg:px-10">
        <HomeLogoLink />
        <NavLink
          to={learnPaths.index()}
          className={({ isActive }) =>
            cn(
              "text-sm transition-colors hover:text-foreground",
              isActive ? "text-foreground" : "text-muted-foreground",
            )
          }
        >
          Learning paths
        </NavLink>
        <div className="ml-auto flex items-center gap-2">
          <ThemeToggle />
          <UserMenu />
        </div>
      </div>
    </nav>
  );
}
