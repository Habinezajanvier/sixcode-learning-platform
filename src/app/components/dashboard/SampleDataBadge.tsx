import { StatusBadge } from "@/app/components/ui/status-badge";

/**
 * Marks a section rendered from sample data because its backend endpoint does not
 * exist yet (remove it when the endpoint is integrated), or an illustration on the
 * landing page that could be taken for live data.
 */
export function SampleDataBadge() {
  return <StatusBadge tone="warning" label="Sample data" />;
}
