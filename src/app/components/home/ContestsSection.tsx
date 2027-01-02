import { ArrowRight } from "lucide-react";
import { Link } from "react-router";
import { Button } from "@/app/components/ui/button";
import { Reveal } from "@/app/components/ui/reveal";
import { learnPaths } from "@/app/lib/learning";
import { PointerTrail } from "./PointerTrail";
import { ContestPreview } from "./preview/ContestPreview";
import { SectionHeading } from "./SectionHeading";

export function ContestsSection() {
  return (
    <section
      aria-labelledby="contests"
      className="relative isolate border-t bg-muted/30"
    >
      <PointerTrail />
      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28 lg:px-10">
        <div className="flex flex-col items-start gap-8 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            id="contests"
            title="Ready to put your skills to the test?"
          >
            Solve problems against the clock, see your score for each one, and
            find out where you stand on the leaderboard.
          </SectionHeading>
          <Button asChild size="lg" variant="outline" data-no-trail>
            <Link to={learnPaths.contests()}>
              Explore contests
              <ArrowRight />
            </Link>
          </Button>
        </div>
        <Reveal className="mt-12">
          <ContestPreview />
        </Reveal>
      </div>
    </section>
  );
}
