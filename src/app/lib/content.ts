import type { StatusView } from "./progress";

const STATUSES: Record<PublicationStatus, StatusView> = {
  draft: { tone: "neutral", label: "Draft" },
  published: { tone: "success", label: "Published" },
  archived: { tone: "warning", label: "Archived" },
};

/** A path's or course's publication status, as the backend holds it. */
export function publicationStatus(status: PublicationStatus): StatusView {
  return STATUSES[status];
}

export interface PublicationAction {
  to: PublicationStatus;
  label: string;
}

/** The status changes offered from each status; the backend accepts any of them. */
export function publicationActions(
  status: PublicationStatus,
): PublicationAction[] {
  switch (status) {
    case "draft":
      return [{ to: "published", label: "Publish" }];
    case "published":
      return [
        { to: "draft", label: "Unpublish" },
        { to: "archived", label: "Archive" },
      ];
    case "archived":
      return [
        { to: "draft", label: "Restore as draft" },
        { to: "published", label: "Publish" },
      ];
  }
}

export const DIFFICULTIES: Difficulty[] = [
  "beginner",
  "intermediate",
  "advanced",
];
export const PUBLICATION_STATUSES: PublicationStatus[] = [
  "draft",
  "published",
  "archived",
];

/** Exercise types as authors choose them, with what each asks of learners. */
export const EXERCISE_TYPE_OPTIONS: { value: ExerciseType; label: string }[] = [
  { value: "coding", label: "Coding — write a solution" },
  { value: "debugging", label: "Debugging — fix the starter code" },
  { value: "project", label: "Project — build several files" },
];

/** Where an exercise appears: the practice catalog, or only inside contests. */
export const EXERCISE_VISIBILITY_OPTIONS: {
  value: ExerciseVisibility;
  label: string;
}[] = [
  { value: "public", label: "Practice catalog" },
  { value: "contest_only", label: "Contests only" },
];
