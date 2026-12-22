import { Outlet } from "react-router";

/** Full-viewport shell: the IDE manages its own scrolling panels. */
export function IdeLayout() {
  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-background">
      <Outlet />
    </div>
  );
}
