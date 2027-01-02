import {
  History,
  ListChecks,
  Settings,
  Users,
  type LucideIcon,
} from "lucide-react";
import { Badge } from "@/app/components/ui/badge";
import { TabsList, TabsTrigger } from "@/app/components/ui/tabs";
import {
  CONTEST_PARTICIPANTS_PAGE_SIZE,
  useContestEvents,
  useContestParticipants,
} from "@/app/hooks/contestManagement.hooks";
import type { ContestTab } from "@/app/hooks/contestTab.hooks";

/** The contest page's tabs, counting what each holds once the backend has said. */
export function ContestTabs({ contest }: { contest: IManagedContest }) {
  // The same first pages the panels open on, so the counts cost no extra request.
  const participants = useContestParticipants(contest.id, {
    page: 1,
    limit: CONTEST_PARTICIPANTS_PAGE_SIZE,
    status: undefined,
  });
  const events = useContestEvents(contest.id, 1);

  const tabs: {
    value: ContestTab;
    label: string;
    icon: LucideIcon;
    count?: number;
  }[] = [
    { value: "settings", label: "Settings", icon: Settings },
    {
      value: "exercises",
      label: "Exercises",
      icon: ListChecks,
      count: contest.exercises.length,
    },
    {
      value: "participants",
      label: "Participants",
      icon: Users,
      count: participants.data?.meta.total,
    },
    {
      value: "history",
      label: "History",
      icon: History,
      count: events.data?.meta.total,
    },
  ];

  return (
    <TabsList look="folder" aria-label="Contest">
      {tabs.map(({ value, label, icon: Icon, count }) => (
        <TabsTrigger key={value} look="folder" value={value}>
          <Icon aria-hidden />
          {label}
          {count !== undefined && (
            <Badge className="rounded-full border-transparent bg-muted text-foreground">
              {count}
            </Badge>
          )}
        </TabsTrigger>
      ))}
    </TabsList>
  );
}
