import { BookCheck, ClipboardCheck, GraduationCap, Route } from "lucide-react";
import { Reveal } from "@/app/components/ui/reveal";
import { ProgressPreview } from "./preview/ProgressPreview";
import { SectionHeading } from "./SectionHeading";

const TRACKED = [
  { icon: BookCheck, label: "Lessons you've completed" },
  { icon: ClipboardCheck, label: "Results for every exercise" },
  { icon: Route, label: "Progress along each learning path" },
  { icon: GraduationCap, label: "Courses you've finished" },
];

export function ProgressSection() {
  return (
    <section aria-labelledby="progress" className="border-t">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-20 sm:px-6 sm:py-28 lg:grid-cols-[1.1fr_1fr] lg:gap-16 lg:px-10">
        <div className="lg:order-last">
          <SectionHeading
            id="progress"
            title="Your progress, one challenge at a time."
          >
            Keep track of what you have learned, the exercises you have
            completed, and how far you have come.
          </SectionHeading>
          <ul className="mt-8 divide-y border-y">
            {TRACKED.map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-3 py-3.5">
                <Icon aria-hidden className="size-4 shrink-0 text-brand" />
                {label}
              </li>
            ))}
          </ul>
        </div>
        <Reveal>
          <ProgressPreview />
        </Reveal>
      </div>
    </section>
  );
}
