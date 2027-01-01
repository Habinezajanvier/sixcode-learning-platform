import { useEffect, useState, useSyncExternalStore } from "react";
import { onlineManager } from "@tanstack/react-query";
import {
  movesStatus,
  nextMilestone,
  serverOffset,
  timeNotice,
} from "@/app/lib/contestSchedule";
import { useContest, useContestRegistration } from "./contests.hooks";

/** Whether the browser is online, as TanStack Query sees it (it refetches on reconnect). */
export function useOnline() {
  return useSyncExternalStore(
    (onChange) => onlineManager.subscribe(onChange),
    () => onlineManager.isOnline(),
  );
}

/** This device's clock, moved to the backend's, ticking once a second. */
function useServerNow(offset: number) {
  const [deviceNow, setDeviceNow] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => setDeviceNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  return deviceNow + offset;
}

/**
 * A contest's countdown, counted against the backend's clock when the learner's
 * registration carried it (`synced`), or this device's otherwise. It only informs:
 * the status always comes from the backend.
 */
export function useContestClock(contest: IContestDetail) {
  const registration = useContestRegistration(contest.id);
  const mine = registration.data;
  const offset = mine
    ? serverOffset(mine.serverTime, registration.dataUpdatedAt)
    : 0;
  const now = useServerNow(offset);
  const milestone = nextMilestone(contest, mine, now);
  const left = milestone ? new Date(milestone.at).getTime() - now : 0;

  return {
    now,
    milestone,
    left,
    passed: !!milestone && left <= 0,
    synced: !!mine,
    online: useOnline(),
    notice: timeNotice(contest, mine, now),
  };
}

const GRACE_MS = 3000;
const AWAIT_MS = 15_000;
const FINALIZE_MS = 60_000;
const MAX_WAIT_MS = 10 * 60_000;

/**
 * Asks the backend again when a contest's milestone passes, since its scheduler alone
 * moves the status: once just after, then every 15 seconds until the status moves; and
 * every minute while an ended contest waits for its final results. It keeps no ticking
 * clock, so the page around it doesn't re-render each second. Mount once a page.
 */
export function useContestRefresh(contest: IContestDetail) {
  const { refetch: refetchContest } = useContest(contest.id);
  const registration = useContestRegistration(contest.id);
  const { refetch: refetchRegistration, data: mine } = registration;
  const offset = mine
    ? serverOffset(mine.serverTime, registration.dataUpdatedAt)
    : 0;
  const online = useOnline();
  const [wake, setWake] = useState(0);

  useEffect(() => {
    if (!online) return;
    const refresh = () => {
      void refetchContest({ cancelRefetch: false });
      void refetchRegistration({ cancelRefetch: false });
    };
    const repeat = (ms: number) => {
      const timer = setInterval(refresh, ms);
      return () => clearInterval(timer);
    };
    if (contest.status === "ended") return repeat(FINALIZE_MS);

    const now = Date.now() + offset;
    const milestone = nextMilestone(contest, mine, now);
    if (!milestone) return;
    const left = new Date(milestone.at).getTime() - now;
    if (left <= 0) {
      return movesStatus(milestone.kind) ? repeat(AWAIT_MS) : undefined;
    }
    // A far-off milestone wakes this up early to re-measure, rather than trust one long timer.
    const due = left + GRACE_MS <= MAX_WAIT_MS;
    const timer = setTimeout(
      () => {
        if (due) refresh();
        setWake((n) => n + 1);
      },
      due ? left + GRACE_MS : MAX_WAIT_MS,
    );
    return () => clearTimeout(timer);
  }, [
    online,
    contest,
    mine,
    offset,
    wake,
    refetchContest,
    refetchRegistration,
  ]);
}
