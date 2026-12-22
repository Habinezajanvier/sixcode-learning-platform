import { Link, useLocation } from "react-router";
import { HomeLogoLink } from "@/app/components/layout/HomeLogoLink";
import { ThemeToggle } from "@/app/components/layout/ThemeToggle";
import { UserMenu } from "@/app/components/layout/UserMenu";
import { Button } from "@/app/components/ui/button";
import { useAuth } from "@/app/context/authContext";

const NAV_LINKS = [
  { href: "#tracks", label: "Tracks" },
  { href: "#how-it-works", label: "How it works" },
  { href: "#mentors", label: "Mentors" },
];

export function PublicNav() {
  const { pathname } = useLocation();
  const { isAuthenticated } = useAuth();

  // The section anchors only exist on the home page, so off-home they point back at it.
  const hrefFor = (href: string) => (pathname === "/" ? href : `/${href}`);

  return (
    <nav className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:h-20 sm:px-6 lg:px-10">
        <HomeLogoLink />

        <div className="hidden items-center gap-8 md:flex">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={hrefFor(link.href)}
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              {link.label}
            </a>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Button asChild size="sm" variant="neutral" className="px-4">
            <Link to="/learn">Learn</Link>
          </Button>
          {isAuthenticated ? (
            <UserMenu />
          ) : (
            <Button asChild size="sm" className="px-4">
              <Link to="/login">Sign in</Link>
            </Button>
          )}
        </div>
      </div>
    </nav>
  );
}
