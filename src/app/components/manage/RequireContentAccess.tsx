import { Outlet, useMatch } from "react-router";
import { ErrorState } from "@/app/components/ui/error-state";
import { useAuth } from "@/app/context/auth";
import { learnPaths } from "@/app/lib/learning";
import { canManageContent } from "@/app/lib/permissions";
import { ManageNav } from "./ManageNav";

const FORBIDDEN: AppError = {
  code: "FORBIDDEN",
  statusCode: 403,
  message: "Content management needs the academy permission.",
};

/** Opens the content-management screens to users the backend lets write content. */
export function RequireContentAccess() {
  const { user } = useAuth();
  // A contest or lesson, new or existing, is a focused screen; its breadcrumbs lead back.
  const contest = useMatch(learnPaths.manageContest(":contestId"));
  const lesson = useMatch(learnPaths.manageLesson(":lessonId"));
  if (!canManageContent(user)) {
    return <ErrorState error={FORBIDDEN} entity="area" />;
  }
  return (
    <div className="space-y-6">
      {!contest && !lesson && <ManageNav />}
      <Outlet />
    </div>
  );
}
