import type { LucideIcon } from "lucide-react";

export interface StatDelta {
  value: string;
  direction: "up" | "down";
}

export interface StatItem {
  label: string;
  value: string;
  caption?: string;
  /** Explanation revealed by an info icon next to the label. */
  hint?: string;
  icon?: LucideIcon;
  /** Trend chip rendered before the caption. */
  delta?: StatDelta;
}

export interface StatGridCardProps {
  stats: StatItem[];
  /** Overrides the grid template — the card defaults to four cells across on `lg`. */
  className?: string;
}
