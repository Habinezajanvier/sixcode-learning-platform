import { useSearchParams } from "react-router";

const TABS = ["settings", "exercises", "participants", "history"] as const;
export type ContestTab = (typeof TABS)[number];

/**
 * The managed contest's open tab, kept in the URL so it survives a refresh and
 * can be linked to. Switching replaces the entry, so Back leaves the contest.
 */
export function useContestTab() {
  const [params, setParams] = useSearchParams();
  const tab = TABS.find((name) => name === params.get("tab")) ?? "settings";

  const setTab = (next: string) =>
    setParams(
      (current) => {
        const updated = new URLSearchParams(current);
        if (next === "settings") updated.delete("tab");
        else updated.set("tab", next);
        return updated;
      },
      { replace: true, preventScrollReset: true },
    );

  return [tab, setTab] as const;
}
