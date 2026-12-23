/**
 * Meaning, not a backend value: each domain maps its own statuses (submission,
 * execution, contest) to a tone. `active` is for work still in flight.
 */
export type StatusTone =
  "neutral" | "active" | "info" | "success" | "warning" | "error";

export interface StatusBadgeProps {
  tone: StatusTone;
  /** Always shown — colour alone never carries the status. */
  label: string;
  className?: string;
}
