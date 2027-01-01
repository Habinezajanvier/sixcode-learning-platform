import { Button } from "@/app/components/ui/button";
import type { ColumnDef } from "@/app/components/ui/data-table";
import { StatusBadge } from "@/app/components/ui/status-badge";
import { participantStatus } from "@/app/lib/contest";
import { participantAction } from "@/app/lib/contestEvents";
import { formatDateTime } from "@/app/lib/format";

/** A participant's name for organisers; some learners have none on the platform. */
export const participantName = (p: IContestParticipant) =>
  p.displayName ?? "Unnamed learner";

interface ParticipantColumnOptions {
  contestStatus: ContestStatus;
  busy: boolean;
  onDisqualify: (participant: IContestParticipant) => void;
  onReinstate: (participant: IContestParticipant) => void;
}

/** Participant columns; scores and ranks are shown as the backend finalized them. */
export function participantColumns({
  contestStatus,
  busy,
  onDisqualify,
  onReinstate,
}: ParticipantColumnOptions): ColumnDef<IContestParticipant>[] {
  return [
    {
      id: "name",
      header: "Participant",
      className: "min-w-48 flex-1",
      mobileRole: "title",
      cell: (row) => (
        <div className="space-y-0.5">
          <span className="font-medium">{participantName(row)}</span>
          {row.disqualificationReason && (
            <p className="text-xs text-muted-foreground">
              {row.disqualificationReason}
            </p>
          )}
        </div>
      ),
    },
    {
      id: "status",
      header: "Status",
      className: "w-36",
      mobileRole: "badge",
      cell: (row) => <StatusBadge {...participantStatus(row.status)} />,
    },
    {
      id: "registeredAt",
      header: "Registered",
      className: "w-44",
      cell: (row) => formatDateTime(row.registeredAt),
    },
    {
      id: "result",
      header: "Final result",
      className: "w-32",
      cell: (row) =>
        row.finalRank === null
          ? "Not final"
          : `#${row.finalRank} · ${row.finalScore ?? 0}`,
    },
    {
      id: "actions",
      header: "Actions",
      className: "w-32",
      cell: (row) => {
        const action = participantAction(row.status, contestStatus);
        if (!action) return null;
        return action === "disqualify" ? (
          <Button
            size="sm"
            variant="neutral"
            disabled={busy}
            onClick={() => onDisqualify(row)}
          >
            Disqualify
          </Button>
        ) : (
          <Button
            size="sm"
            variant="neutral"
            disabled={busy}
            onClick={() => onReinstate(row)}
          >
            Reinstate
          </Button>
        );
      },
    },
  ];
}
