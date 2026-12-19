import { BadgeCheck, BookOpen, Code2, Users } from "lucide-react";
import { FeatureCard } from "@/app/components/home/FeatureCard";
import { Typography } from "@/app/components/ui/typography";

const FEATURES = [
  {
    icon: BookOpen,
    title: "Structured tracks",
    description:
      "Follow a clear path from your first line of code to production-grade systems.",
  },
  {
    icon: Code2,
    title: "Real projects",
    description:
      "Build and ship projects that mirror the work engineering teams do every day.",
  },
  {
    icon: Users,
    title: "Mentorship",
    description:
      "Get code reviews and guidance from senior engineers in the SixCode community.",
  },
  {
    icon: BadgeCheck,
    title: "Verification",
    description:
      "Prove your skills and earn a verified engineer profile employers can trust.",
  },
];

export function FeaturesSection() {
  return (
    <section
      id="tracks"
      className="mx-auto max-w-7xl scroll-mt-24 px-4 pb-24 sm:px-6 lg:px-10"
    >
      <Typography variant="overline" className="font-mono">
        Why SixCode
      </Typography>
      <Typography variant="h2" className="mt-3 max-w-xl">
        Everything you need to grow as an engineer
      </Typography>
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {FEATURES.map((feature) => (
          <FeatureCard key={feature.title} {...feature} />
        ))}
      </div>
    </section>
  );
}
