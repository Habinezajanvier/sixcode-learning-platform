import { ArrowRight } from "lucide-react";
import { Link } from "react-router";
import { Badge } from "@/app/components/ui/badge";
import { Button } from "@/app/components/ui/button";
import { Typography } from "@/app/components/ui/typography";
import { learnPaths } from "@/app/lib/learning";
import { AccountNote } from "./AccountNote";
import { HeroBackdrop } from "./HeroBackdrop";
import { WorkspacePreview } from "./preview/WorkspacePreview";

export function HeroSection() {
  return (
    <section className="relative isolate">
      <HeroBackdrop />
      <div className="mx-auto max-w-6xl px-4 pt-14 pb-20 sm:px-6 sm:pt-20 sm:pb-28 lg:px-10">
        <div
          data-no-trail
          className="mx-auto flex max-w-4xl flex-col items-center text-center"
        >
          <Badge
            variant="secondary"
            className="font-mono tracking-widest text-accent-foreground uppercase"
          >
            Learn · Practice · Build
          </Badge>
          <Typography
            variant="display"
            className="mt-6 text-4xl text-balance sm:text-6xl lg:text-7xl"
          >
            Learn to code by{" "}
            <span className="text-brand">actually writing code.</span>
          </Typography>
          <Typography variant="lead" className="mt-6 max-w-2xl text-pretty">
            Go beyond watching tutorials. Learn programming concepts, solve real
            coding exercises, get feedback on your solutions, and build skills
            through practice.
          </Typography>
          <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <Button asChild size="lg">
              <Link to={learnPaths.catalog()}>
                Explore learning paths
                <ArrowRight />
              </Link>
            </Button>
            <Button asChild size="lg" variant="neutral">
              <Link to={learnPaths.exercises()}>Try an exercise</Link>
            </Button>
          </div>
          <AccountNote className="mt-4" />
        </div>
        <div className="mt-12 motion-safe:animate-in motion-safe:duration-700 motion-safe:fade-in motion-safe:slide-in-from-bottom-6 sm:mt-16">
          <WorkspacePreview />
        </div>
      </div>
    </section>
  );
}
