import { useState } from "react";
import { canSubmit } from "@/app/lib/exercise";
import {
  isSubmissionInProgress,
  submissionSnapshot,
} from "@/app/lib/submission";
import {
  useContestSubmissions,
  useSubmitContestExercise,
} from "./contests.hooks";
import type {
  SubmittableWorkspace,
  WorkspaceSubmission,
} from "./exerciseSubmission.hooks";
import { useSubmission } from "./submissions.hooks";

/** Why a contest exercise can't be submitted now, read from the backend's statuses. */
function unavailableReason(
  contest: Pick<IContest, "status">,
  registration: IContestRegistration | null | undefined,
  language: IExerciseLanguage | undefined,
) {
  if (!canSubmit(language)) {
    return "This language runs in your browser, so it isn't submitted for marks";
  }
  if (contest.status !== "active")
    return "The contest isn't accepting submissions";
  if (
    registration?.status !== "registered" &&
    registration?.status !== "active"
  ) {
    return "Register for the contest to submit";
  }
  return null;
}

/**
 * Submitting a contest exercise from its workspace, and the attempt to show: the one
 * just submitted, otherwise the learner's latest for this exercise. The contest's
 * timing, limit and registration are checked by the backend on every submit.
 */
export function useContestExerciseSubmission(
  contest: IContestDetail,
  contestExercise: IContestExercise,
  registration: IContestRegistration | null | undefined,
  { language, files, readDraft }: SubmittableWorkspace,
  onSubmitted: () => void,
): WorkspaceSubmission {
  const [submittedId, setSubmittedId] = useState<string | undefined>();
  const history = useContestSubmissions(contest.id, contestExercise.id);
  const latestId = submittedId ?? history.data?.entries[0]?.submissionId;
  const submission = useSubmission(latestId);
  const mutation = useSubmitContestExercise(contest.id);
  const reason = unavailableReason(contest, registration, language);
  const inProgress =
    !!submission.data && isSubmissionInProgress(submission.data.status);

  const submit = () => {
    if (reason || !language || mutation.isPending || inProgress) return;
    mutation.mutate(
      {
        contestExerciseId: contestExercise.id,
        exerciseLanguageId: language.id,
        sourceSnapshot: submissionSnapshot(files, readDraft),
      },
      {
        onSuccess: ({ data }) => {
          setSubmittedId(data.submissionId);
          onSubmitted();
        },
      },
    );
  };

  return {
    exerciseId: contestExercise.exerciseId,
    available: reason === null,
    unavailableReason: reason,
    browserOnly: !canSubmit(language),
    submit,
    isSubmitting: mutation.isPending,
    inProgress,
    submission,
    hasAttempt: !!latestId,
    history,
  };
}
