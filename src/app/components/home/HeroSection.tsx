import { ArrowRight } from "lucide-react";
import { Link } from "react-router";
import { Badge } from "@/app/components/ui/badge";
import { Button } from "@/app/components/ui/button";
import { Typography } from "@/app/components/ui/typography";

export function HeroSection() {
  return (
    <section className="mx-auto flex max-w-4xl flex-col items-center px-4 pt-20 pb-24 text-center sm:px-6 sm:pt-28">
      <Badge
        variant="secondary"
        className="font-mono tracking-widest uppercase"
      >
        SixCode Academy
      </Badge>
      <Typography variant="display" className="mt-6 text-5xl sm:text-7xl">
        Learn to code, <span className="text-brand">from beginner</span> to
        senior.
      </Typography>
      <Typography variant="lead" className="mt-6 max-w-2xl">
        Structured tracks, hands-on projects and mentorship from senior
        engineers — everything you need to become a verified developer.
      </Typography>
      <div className="mt-10 flex flex-col gap-3 sm:flex-row">
        <Button asChild size="lg">
          <Link to="/login">
            Start learning
            <ArrowRight />
          </Link>
        </Button>
        <Button asChild size="lg" variant="neutral">
          <a href="#tracks">Explore tracks</a>
        </Button>
      </div>
    </section>
  );
}
