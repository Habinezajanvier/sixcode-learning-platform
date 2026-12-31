import { StatusBadge } from "@/app/components/ui/status-badge";
import { useContestRegistration } from "@/app/hooks/contests.hooks";
import { participantStatus } from "@/app/lib/contest";

/** The learner's own registration, once known; nothing while it loads or if it fails. */
export function ContestRegistration({ contestId }: { contestId: string }) {
  const { data } = useContestRegistration(contestId);
  if (data === undefined) return null;
  if (data === null) {
    return <StatusBadge tone="neutral" label="Not registered" />;
  }
  return <StatusBadge {...participantStatus(data.status)} />;
}
