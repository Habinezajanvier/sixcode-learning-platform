import { Link } from "react-router";
import { HomeLogoLink } from "@/app/components/layout/HomeLogoLink";
import { ThemeToggle } from "@/app/components/layout/ThemeToggle";
import { UserMenu } from "@/app/components/layout/UserMenu";
import { Button } from "@/app/components/ui/button";
import { tabStyles } from "@/app/components/ui/tab-styles";
import { cn } from "@/app/components/ui/utils";
import { useAuth } from "@/app/context/auth";
import { useScrolled } from "@/app/hooks/scroll.hooks";
import { learnPaths } from "@/app/lib/learning";
import { MobileNav } from "./MobileNav";
import { NavDropdown } from "./NavDropdown";
import { EXPLORE_LINKS, PAGE_LINKS } from "./publicLinks";

export function PublicNav() {
  const { isAuthenticated } = useAuth();
  const scrolled = useScrolled();

  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b transition-colors duration-300",
        scrolled
          ? "border-border/60 bg-background/80 backdrop-blur"
          : "border-transparent bg-background",
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-8 px-4 sm:h-20 sm:px-6 lg:px-10">
        <HomeLogoLink />

        <nav
          aria-label="Main"
          className="hidden items-stretch gap-1 self-stretch lg:flex"
        >
          <NavDropdown label="Explore" links={EXPLORE_LINKS} />
          {PAGE_LINKS.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={cn(tabStyles(), "before:inset-y-5")}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <ThemeToggle />
          {!isAuthenticated && (
            <Button asChild variant="ghost" className="max-md:hidden">
              <Link to="/login">Sign in</Link>
            </Button>
          )}
          <Button asChild className="max-md:hidden">
            <Link to={learnPaths.dashboard()}>
              {isAuthenticated ? "Dashboard" : "Start learning"}
            </Link>
          </Button>
          <UserMenu />
          <MobileNav />
        </div>
      </div>
    </header>
  );
}
