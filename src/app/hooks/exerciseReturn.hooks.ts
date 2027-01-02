import { useLocation } from "react-router";

interface ExerciseLinkState {
  exercisesUrl: string;
}

/** Link state for opening an exercise from the exercise list: the list as it stands, page and filters included. */
export function useExerciseLinkState(): ExerciseLinkState {
  const { pathname, search } = useLocation();
  return { exercisesUrl: pathname + search };
}

/** Where leaving an exercise's screen leads: the exercise list if it was opened from there, else its course. */
export function useExerciseReturn(courseUrl: string) {
  const state = useLocation().state as Partial<ExerciseLinkState> | null;
  return state?.exercisesUrl
    ? { url: state.exercisesUrl, state }
    : { url: courseUrl, state: undefined };
}
