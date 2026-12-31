import { useState } from "react";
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

interface SubmittableWorkspace {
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
) {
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
    /** The language runs on the server, so it can be submitted. */
    available,
    submit,
    isSubmitting: mutation.isPending,
    /** The attempt on screen is still executing or being assessed. */
    inProgress,
    submission,
    /** Whether the learner has any attempt to show, once the history has loaded. */
    hasAttempt: !!latestId,
    /** The learner's attempts haven't loaded, so whether there is one is unknown. */
    history,
  };
}

/** The workspace's submission state, as the Results tab reads it. */
export type ExerciseSubmission = ReturnType<typeof useExerciseSubmission>;
