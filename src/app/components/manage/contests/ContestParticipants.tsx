import { useState } from "react";
import { ConfirmDialog } from "@/app/components/ui/confirm-dialog";
import { DataTable } from "@/app/components/ui/data-table";
import { ErrorState } from "@/app/components/ui/error-state";
import { Select } from "@/app/components/ui/select";
import { useNotification } from "@/app/context/notificationContext";
import {
  CONTEST_PARTICIPANTS_PAGE_SIZE,
  useContestParticipants,
  useParticipantMutations,
} from "@/app/hooks/contestManagement.hooks";
import { participantStatus } from "@/app/lib/contest";
import { DisqualifyDialog } from "./DisqualifyDialog";
import { participantColumns, participantName } from "./participantColumns";

const STATUSES: ContestParticipantStatus[] = [
  "registered",
  "active",
  "withdrawn",
  "disqualified",
];

export function ContestParticipants({ contest }: { contest: IManagedContest }) {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<ContestParticipantStatus | "">("");
  const [disqualifying, setDisqualifying] =
    useState<IContestParticipant | null>(null);
  const [reinstating, setReinstating] = useState<IContestParticipant | null>(
    null,
  );
  const participants = useContestParticipants(contest.id, {
    page,
    limit: CONTEST_PARTICIPANTS_PAGE_SIZE,
    status: status || undefined,
  });
  const { disqualify, reinstate } = useParticipantMutations(contest.id);
  const { notify } = useNotification();

  if (participants.isError)
    return (
      <ErrorState
        error={participants.error}
        onRetry={() => void participants.refetch()}
      />
    );

  const total = participants.data?.meta.total ?? 0;
  return (
    <>
      <DataTable
        columns={participantColumns({
          contestStatus: contest.status,
          busy: disqualify.isPending || reinstate.isPending,
          onDisqualify: setDisqualifying,
          onReinstate: setReinstating,
        })}
        data={participants.data?.data ?? []}
        isLoading={participants.isPending || participants.isPlaceholderData}
        filters={
          <Select
            size="sm"
            aria-label="Participant status"
            value={status}
            onChange={(event) => {
              setStatus(event.target.value as ContestParticipantStatus | "");
              setPage(1);
            }}
          >
            <option value="">Any status</option>
            {STATUSES.map((value) => (
              <option key={value} value={value}>
                {participantStatus(value).label}
              </option>
            ))}
          </Select>
        }
        pagination={
          total > CONTEST_PARTICIPANTS_PAGE_SIZE
            ? {
                page,
                pageSize: CONTEST_PARTICIPANTS_PAGE_SIZE,
                total,
                onPageChange: setPage,
              }
            : undefined
        }
        emptyTitle={status ? "No participants match" : "Nobody registered yet"}
        emptyDescription={
          status
            ? "Try another status."
            : "Learners appear here once they register."
        }
      />
      <DisqualifyDialog
        name={disqualifying && participantName(disqualifying)}
        onClose={() => setDisqualifying(null)}
        isPending={disqualify.isPending}
        onConfirm={(reason) =>
          disqualify
            .mutateAsync({ participantId: disqualifying!.id, reason })
            .then(() => notify("Participant disqualified", "success"))
        }
      />
      <ConfirmDialog
        open={reinstating !== null}
        onOpenChange={(open) => !open && setReinstating(null)}
        title={`Reinstate ${reinstating ? participantName(reinstating) : ""}?`}
        description="They return to the standings with the submissions they made, and can take part again if there is time left."
        confirmLabel="Reinstate"
        onConfirm={() =>
          reinstate
            .mutateAsync(reinstating!.id)
            .then(() => notify("Participant reinstated", "success"))
        }
      />
    </>
  );
}
