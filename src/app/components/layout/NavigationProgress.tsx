import { useNavigation } from "react-router";

/** Pages load on demand, so a click can wait on a chunk; this bar shows the wait. */
export function NavigationProgress() {
  const { state } = useNavigation();
  if (state === "idle") return null;

  return (
    <div
      role="progressbar"
      aria-label="Loading page"
      className="fixed inset-x-0 top-0 z-50 h-0.5 animate-pulse bg-brand"
    />
  );
}
