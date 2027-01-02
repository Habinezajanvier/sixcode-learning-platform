import { useEffect, useState } from "react";
import { Menu } from "lucide-react";
import { Link } from "react-router";
import { Button } from "@/app/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/app/components/ui/dialog";
import { useAuth } from "@/app/context/auth";
import { VITE_SIX_CODE_URL } from "@/app/lib/constant";
import { learnPaths } from "@/app/lib/learning";
import { EXPLORE_LINKS, PAGE_LINKS } from "./publicLinks";

/** The public navigation below `lg`, as a sheet over the top of the page. */
export function MobileNav() {
  const [open, setOpen] = useState(false);
  const { isAuthenticated } = useAuth();

  // Its trigger is hidden from `lg` up, so an open sheet would be stranded on rotation.
  useEffect(() => {
    const wide = window.matchMedia?.("(min-width: 64rem)");
    const onChange = () => wide.matches && setOpen(false);
    wide?.addEventListener("change", onChange);
    return () => wide?.removeEventListener("change", onChange);
  }, []);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="neutral"
          size="icon"
          aria-label="Open menu"
          className="lg:hidden"
        >
          <Menu />
        </Button>
      </DialogTrigger>
      <DialogContent
        aria-describedby={undefined}
        className="top-0 left-0 max-h-dvh w-full max-w-none translate-x-0 translate-y-0 rounded-none border-x-0 border-t-0 px-4 pt-5 pb-6 data-[state=closed]:zoom-out-100 data-[state=closed]:slide-out-to-top-4 data-[state=open]:zoom-in-100 data-[state=open]:slide-in-from-top-4 sm:px-6"
      >
        <DialogTitle>Menu</DialogTitle>
        <nav aria-label="Mobile">
          <ul className="divide-y">
            {[...EXPLORE_LINKS, ...PAGE_LINKS].map((link) => (
              <li key={link.to}>
                <DialogClose asChild>
                  <Link
                    to={link.to}
                    className="flex min-h-12 items-center rounded-sm text-base font-medium transition-colors outline-none hover:text-brand focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {link.label}
                  </Link>
                </DialogClose>
              </li>
            ))}
          </ul>
        </nav>
        <div className="grid gap-3">
          <Button asChild size="lg">
            <Link to={learnPaths.dashboard()}>
              {isAuthenticated ? "Dashboard" : "Start learning"}
            </Link>
          </Button>
          {!isAuthenticated && (
            <>
              <Button asChild size="lg" variant="neutral">
                <Link to="/login">Sign in</Link>
              </Button>
              {VITE_SIX_CODE_URL && (
                <Button asChild variant="link">
                  <a href={VITE_SIX_CODE_URL}>Create an account</a>
                </Button>
              )}
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
