import { Outlet } from "react-router";
import { ErrorState } from "@/app/components/ui/error-state";
import { useAuth } from "@/app/context/auth";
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
  if (!canManageContent(user)) {
    return <ErrorState error={FORBIDDEN} entity="area" />;
  }
  return (
    <div className="space-y-6">
      <ManageNav />
      <Outlet />
    </div>
  );
}
