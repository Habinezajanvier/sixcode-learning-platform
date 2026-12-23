export interface ErrorStateProps {
  /** The failure as thrown or returned by a query; decides the copy and icon. */
  error: unknown;
  /** What failed to load, read into the copy: "course" → "Couldn't load this course". */
  entity?: string;
  /** Shown as "Try again" only for failures a retry can fix (offline, server errors). */
  onRetry?: () => void;
  /** Extra call to action beside the retry, such as a link back to a list. */
  action?: React.ReactNode;
  className?: string;
}
