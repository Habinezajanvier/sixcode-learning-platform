import { useEffect, useRef } from "react";
import { Link } from "react-router";
import { Alert } from "@/app/components/ui/alert";
import { Button } from "@/app/components/ui/button";
import { useNotification } from "@/app/context/notificationContext";
import { useContestClock } from "@/app/hooks/contestClock.hooks";
import { learnPaths } from "@/app/lib/learning";

/**
 * Tells a participant their time, or the contest, is over: inline for as long as it
 * holds, and with a toast when it happens while they work. Drafts stay editable.
 */
export function ContestTimeNotice({ contest }: { contest: IContestDetail }) {
  const { notice } = useContestClock(contest);
  const { notify } = useNotification();
  const shown = useRef(notice?.title);

  useEffect(() => {
    if (notice && notice.title !== shown.current) notify(notice, "warning");
    shown.current = notice?.title;
  }, [notice, notify]);

  if (!notice) return null;
  return (
    <Alert
      variant="warning"
      title={notice.title}
      className="rounded-none border-x-0 border-t-0"
      action={
        <Button asChild variant="neutral" size="sm">
          <Link to={learnPaths.contest(contest.id)}>Contest page</Link>
        </Button>
      }
    >
      {notice.description}
    </Alert>
  );
}
