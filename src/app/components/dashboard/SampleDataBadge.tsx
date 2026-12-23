import { StatusBadge } from "@/app/components/ui/status-badge";

/**
 * Marks a section rendered from sample data because its backend endpoint does not
 * exist yet. Remove it from the section when the endpoint is integrated.
 */
export function SampleDataBadge() {
  return <StatusBadge tone="warning" label="Sample data" />;
}
