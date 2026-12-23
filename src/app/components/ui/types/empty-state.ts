import type { LucideIcon } from "lucide-react";

export interface EmptyStateProps {
  title: string;
  description?: string;
  /** Defaults to a search-miss icon. */
  icon?: LucideIcon;
  /** Call to action under the description, such as a button that clears filters. */
  action?: React.ReactNode;
  className?: string;
  /** `alert` when the state reports a failure, so screen readers announce it. */
  role?: React.AriaRole;
}
