import { useState } from "react";
import type { UseQueryResult } from "@tanstack/react-query";
import { canSubmit } from "@/app/lib/exercise";
import {
  isSubmissionInProgress,
  submissionSnapshot,
} from "@/app/lib/submission";
import {
  useExerciseSubmissions,
  useSubmission,
  useSubmitExercise,
} from "./submissions.hooks";

/**
 * What the IDE reads of submitting, whatever the attempt is for: practice, or a
 * contest exercise.
 */
export interface WorkspaceSubmission {
  exerciseId: string;
  /** The attempt can be submitted from here now. */
  available: boolean;
  /** Why it can't, when it can't. */
  unavailableReason: string | null;
  /** The language runs only in the browser, so nothing is ever submitted for it. */
  browserOnly: boolean;
  submit: () => void;
  isSubmitting: boolean;
  /** The attempt on screen is still executing or being assessed. */
  inProgress: boolean;
  submission: UseQueryResult<ISubmissionDetail>;
  /** Whether the learner has any attempt to show, once the history has loaded. */
  hasAttempt: boolean;
  /** The learner's attempts haven't loaded, so whether there is one is unknown. */
  history: Pick<UseQueryResult, "isPending" | "isError" | "error" | "refetch">;
}

export interface SubmittableWorkspace {
  language?: IExerciseLanguage;
  files: IExerciseFile[];
  readDraft: (path: string) => string | undefined;
}

/**
 * Submitting an exercise from its workspace, and the attempt to show for it: the one
 * just submitted, otherwise the learner's latest. `onSubmitted` runs once the backend
 * has accepted the files.
 */
export function useExerciseSubmission(
  exercise: IExerciseDetail,
  { language, files, readDraft }: SubmittableWorkspace,
  onSubmitted: () => void,
): WorkspaceSubmission {
  const [submittedId, setSubmittedId] = useState<string | undefined>();
  const history = useExerciseSubmissions(exercise.id);
  const latestId = submittedId ?? history.data?.submissions[0]?.id;
  const submission = useSubmission(latestId);
  const mutation = useSubmitExercise();
  const available = canSubmit(language);
  const inProgress =
    !!submission.data && isSubmissionInProgress(submission.data.status);

  const submit = () => {
    if (!available || !language || mutation.isPending || inProgress) return;
    mutation.mutate(
      {
        exerciseId: exercise.id,
        exerciseLanguageId: language.id,
        // Read afresh: Monaco's last keystroke may not have reached state yet.
        sourceSnapshot: submissionSnapshot(files, readDraft),
      },
      {
        onSuccess: ({ data }) => {
          setSubmittedId(data.id);
          onSubmitted();
        },
      },
    );
  };

  return {
    exerciseId: exercise.id,
    available,
    unavailableReason: available
      ? null
      : "This language runs in your browser, so it isn't submitted for marks",
    browserOnly: !available,
    submit,
    isSubmitting: mutation.isPending,
    inProgress,
    submission,
    hasAttempt: !!latestId,
    history,
  };
}

/** The workspace's submission state, as the Results tab reads it. */
export type ExerciseSubmission = WorkspaceSubmission;
