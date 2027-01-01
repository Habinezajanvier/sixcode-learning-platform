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
