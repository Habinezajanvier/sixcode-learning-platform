import { ArrowRight } from "lucide-react";
import { Link } from "react-router";
import { Button } from "@/app/components/ui/button";
import { Typography } from "@/app/components/ui/typography";
import { useAuth } from "@/app/context/auth";
import { learnPaths } from "@/app/lib/learning";
import { AccountNote } from "./AccountNote";

const HEXAGON = "24,4 41.3,14 41.3,34 24,44 6.7,34 6.7,14";

export function ClosingSection() {
  const { isAuthenticated } = useAuth();

  return (
    <section
      aria-labelledby="closing"
      className="relative isolate overflow-hidden border-t"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(50%_90%_at_50%_100%,var(--brand-mint),transparent)] opacity-35 dark:opacity-20"
      />
      {/* The logo's hexagon, nested; the smallest is wide enough to clear the text. */}
      <svg
        aria-hidden
        viewBox="0 0 48 48"
        fill="none"
        className="pointer-events-none absolute top-1/2 left-1/2 -z-10 size-256 -translate-1/2 overflow-visible stroke-brand/20"
        strokeWidth="0.06"
      >
        {[1, 1.25, 1.5].map((scale) => (
          <polygon
            key={scale}
            points={HEXAGON}
            transform={`translate(24 24) scale(${scale}) translate(-24 -24)`}
          />
        ))}
      </svg>
      <div className="mx-auto flex max-w-3xl flex-col items-center px-4 py-24 text-center sm:px-6 sm:py-32">
        <Typography
          variant="h2"
          id="closing"
          className="text-4xl leading-tight text-balance sm:text-5xl sm:leading-tight"
        >
          Your next line of code starts here.
        </Typography>
        <Typography variant="lead" className="mt-4">
          Start learning, keep practising, and see what you can build.
        </Typography>
        <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          <Button asChild size="lg">
            <Link to={learnPaths.dashboard()}>
              {isAuthenticated ? "Go to your dashboard" : "Start learning"}
              <ArrowRight />
            </Link>
          </Button>
          <Button asChild size="lg" variant="neutral">
            <Link to="/#platform">Explore the platform</Link>
          </Button>
        </div>
        <AccountNote className="mt-4" />
      </div>
    </section>
  );
}
