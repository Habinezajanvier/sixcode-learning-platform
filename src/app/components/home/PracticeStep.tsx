import { Reveal } from "@/app/components/ui/reveal";
import { Typography } from "@/app/components/ui/typography";

interface PracticeStepProps {
  number: number;
  title: string;
  description: string;
  /** What the platform shows at this stage. */
  screen: React.ReactNode;
}

/** A stage of the journey, joined to the next by a line: down the side, or across from `xl`. */
export function PracticeStep({
  number,
  title,
  description,
  screen,
}: PracticeStepProps) {
  return (
    <li className="group relative flex gap-5 pb-12 last:pb-0 xl:flex-col xl:gap-6 xl:pb-0">
      <span
        aria-hidden
        className="absolute top-10 bottom-0 left-5 w-px bg-brand/40 group-last:hidden xl:top-5 xl:-right-6 xl:bottom-auto xl:left-10 xl:h-px xl:w-auto"
      />
      <span
        aria-hidden
        className="relative flex size-10 shrink-0 items-center justify-center font-mono text-sm font-semibold text-brand"
      >
        <svg
          viewBox="0 0 48 48"
          className="absolute inset-0 size-full fill-background stroke-brand/60"
        >
          <polygon
            points="24,4 41.3,14 41.3,34 24,44 6.7,34 6.7,14"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </svg>
        <span className="relative">{number}</span>
      </span>
      <Reveal
        delay={(number - 1) * 100}
        className="flex min-w-0 flex-1 flex-col gap-5 sm:max-xl:grid sm:max-xl:grid-cols-2 sm:max-xl:gap-8"
      >
        <div className="xl:min-h-28">
          <Typography variant="h3" className="pt-1.5 text-lg xl:pt-0">
            {title}
          </Typography>
          <Typography
            variant="small"
            className="mt-1.5 text-pretty text-muted-foreground"
          >
            {description}
          </Typography>
        </div>
        <div
          aria-hidden
          className="min-w-0 overflow-hidden rounded-xl border bg-card text-sm xl:h-60"
        >
          {screen}
        </div>
      </Reveal>
    </li>
  );
}
