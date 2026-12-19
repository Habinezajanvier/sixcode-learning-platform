import { ArrowDownRight, ArrowUpRight, Info } from "lucide-react";
import { Card } from "./card";
import { Tooltip, TooltipContent, TooltipTrigger } from "./tooltip";
import { Typography } from "./typography";
import { cn } from "./utils";
import type {
  StatDelta,
  StatGridCardProps,
  StatItem,
} from "./types/stat-grid-card";

function MetaLabel({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <Typography
      variant="overline"
      className={cn(
        "[font-family:var(--font-mono)] text-[10px] font-medium tracking-[0.14em]",
        className,
      )}
      {...props}
    />
  );
}

// Tinted by which way the number moved, not by whether the move is good news.
function DeltaChip({ value, direction }: StatDelta) {
  const Icon = direction === "up" ? ArrowUpRight : ArrowDownRight;

  return (
    <MetaLabel
      className={cn(
        "flex items-center gap-0.5",
        direction === "up" ? "text-success" : "text-destructive",
      )}
    >
      <Icon className="size-3 shrink-0" />
      {value}
    </MetaLabel>
  );
}

function StatCell({
  label,
  value,
  caption,
  hint,
  icon: Icon,
  delta,
}: StatItem) {
  return (
    <div className="flex flex-col gap-3 p-5">
      <div className="flex items-start justify-between gap-2">
        <MetaLabel>{label}</MetaLabel>
        {hint && (
          <Tooltip>
            <TooltipTrigger
              type="button"
              aria-label={`About ${label}`}
              className="cursor-pointer text-muted-foreground/60 transition-colors hover:text-foreground"
            >
              <Info className="size-4" />
            </TooltipTrigger>
            <TooltipContent side="top" className="max-w-60">
              {hint}
            </TooltipContent>
          </Tooltip>
        )}
        {!hint && Icon && <Icon className="size-4 text-brand" />}
      </div>
      <p className="text-3xl leading-none font-semibold text-foreground">
        {value}
      </p>
      {(delta || caption) && (
        <div className="flex items-center gap-1.5">
          {delta && <DeltaChip {...delta} />}
          {caption && (
            <MetaLabel className="text-muted-foreground/80">
              {caption}
            </MetaLabel>
          )}
        </div>
      )}
    </div>
  );
}

export function StatGridCard({ stats, className }: StatGridCardProps) {
  return (
    <Card
      className={cn(
        "grid grid-cols-1 gap-0 divide-y divide-border overflow-hidden py-0 sm:grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-y-0",
        className,
      )}
    >
      {stats.map((stat) => (
        <StatCell key={stat.label} {...stat} />
      ))}
    </Card>
  );
}
