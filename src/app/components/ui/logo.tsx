import { useId } from "react";
import { cn } from "./utils";

interface LogoMarkProps {
  className?: string;
}

function LogoMark({ className }: LogoMarkProps) {
  // Each instance needs its own gradient id, or every mark after the first on a page loses its fill.
  const gradientId = `sc-mint-${useId().replace(/:/g, "")}`;

  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={cn("size-9 shrink-0", className)}
    >
      <defs>
        <linearGradient
          id={gradientId}
          x1="6"
          y1="4"
          x2="42"
          y2="44"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="var(--brand-mint-light)" />
          <stop offset="1" stopColor="var(--brand-mint-dark)" />
        </linearGradient>
      </defs>
      <polygon
        points="24,4 41.32,14 41.32,34 24,44 6.68,34 6.68,14"
        fill={`url(#${gradientId})`}
        stroke={`url(#${gradientId})`}
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <g
        stroke="var(--brand-ink)"
        strokeWidth="3.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M18.5 18 L13 24 L18.5 30" />
        <path d="M29.5 18 L35 24 L29.5 30" />
        <path d="M26.4 16.4 L21.6 31.6" />
      </g>
    </svg>
  );
}

/** The two-tone "SixCode" wordmark: "Six" follows the text colour, "Code" is brand mint. */
function Wordmark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "font-display text-2xl font-bold tracking-tight text-foreground",
        className,
      )}
    >
      Six<span className="text-brand">Code</span>
    </span>
  );
}

interface LogoProps {
  className?: string;
  markClassName?: string;
  withWordmark?: boolean;
}

function Logo({ className, markClassName, withWordmark = true }: LogoProps) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark className={markClassName} />
      {withWordmark && <Wordmark />}
    </span>
  );
}

export { Logo, LogoMark, Wordmark };
