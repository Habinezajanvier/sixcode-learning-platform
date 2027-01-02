import { Reveal } from "@/app/components/ui/reveal";
import { Typography } from "@/app/components/ui/typography";
import { cn } from "@/app/components/ui/utils";
import { ContestVisual } from "./capabilities/ContestVisual";
import { EditorVisual } from "./capabilities/EditorVisual";
import { FeedbackVisual } from "./capabilities/FeedbackVisual";
import { PathVisual } from "./capabilities/PathVisual";
import { SectionHeading } from "./SectionHeading";

const CAPABILITIES = [
  {
    title: "Structured learning",
    description:
      "Follow organised learning paths, courses, and lessons that take you from fundamental concepts to more advanced topics.",
    visual: PathVisual,
    wide: true,
  },
  {
    title: "Hands-on practice",
    description:
      "Write and improve your own code in an integrated workspace, instead of relying on explanations alone.",
    visual: EditorVisual,
    wide: false,
  },
  {
    title: "Instant feedback",
    description:
      "See what works, what doesn't, and where to improve through automated assessment.",
    visual: FeedbackVisual,
    wide: false,
  },
  {
    title: "Coding challenges",
    description:
      "Put your skills to the test with timed contests and a leaderboard.",
    visual: ContestVisual,
    wide: true,
  },
];

export function CapabilitiesSection() {
  return (
    <section
      id="platform"
      aria-labelledby="capabilities"
      className="mx-auto max-w-6xl scroll-mt-8 px-4 py-20 sm:px-6 sm:py-28 lg:px-10"
    >
      <SectionHeading
        id="capabilities"
        title="Everything you need to become a better programmer."
      >
        One connected learning experience, from your first line of code to more
        challenging projects.
      </SectionHeading>

      {/* One frame split by hairlines: the gaps show its border-coloured background. */}
      <Reveal className="mt-12 grid gap-px overflow-hidden rounded-2xl border bg-border lg:grid-cols-5">
        {CAPABILITIES.map(({ title, description, visual: Visual, wide }) => (
          <div
            key={title}
            className={cn(
              "grid min-w-0 gap-8 bg-card p-6 sm:p-8",
              wide
                ? "content-center sm:grid-cols-2 sm:items-center lg:col-span-3"
                : "content-between sm:max-lg:grid-cols-2 sm:max-lg:items-center lg:col-span-2",
            )}
          >
            <div>
              <Typography variant="h3" className="text-xl">
                {title}
              </Typography>
              <Typography
                variant="small"
                className="mt-2 text-pretty text-muted-foreground"
              >
                {description}
              </Typography>
            </div>
            {/* An illustration of the text beside it. */}
            <div aria-hidden className="min-w-0">
              <Visual />
            </div>
          </div>
        ))}
      </Reveal>
    </section>
  );
}
