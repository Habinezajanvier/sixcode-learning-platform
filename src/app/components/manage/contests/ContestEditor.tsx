import { Alert } from "@/app/components/ui/alert";
import { StatusBadge } from "@/app/components/ui/status-badge";
import { Tabs, TabsContent } from "@/app/components/ui/tabs";
import { Typography } from "@/app/components/ui/typography";
import { useContestExerciseLanguages } from "@/app/hooks/contestManagement.hooks";
import { useContestTab } from "@/app/hooks/contestTab.hooks";
import { contestStatus } from "@/app/lib/contest";
import { contestReadiness } from "@/app/lib/contestForm";
import { learnPaths } from "@/app/lib/learning";
import { ContentHeader } from "../ContentHeader";
import { ContestExercises } from "./ContestExercises";
import { ContestHistory } from "./ContestHistory";
import { ContestInviteCode } from "./ContestInviteCode";
import { ContestLifecycleActions } from "./ContestLifecycleActions";
import { ContestParticipants } from "./ContestParticipants";
import { ContestSettings } from "./ContestSettings";
import { ContestTabs } from "./ContestTabs";

/** A contest's settings, exercises and lifecycle; only drafts can be changed. */
export function ContestEditor({ contest }: { contest: IManagedContest }) {
  const draft = contest.status === "draft";
  const [tab, setTab] = useContestTab();
  const languages = useContestExerciseLanguages(contest);
  const issues = draft ? contestReadiness(contest, languages) : [];

  return (
    <div className="space-y-8">
      <ContentHeader
        crumbs={[
          { label: "Contests", to: learnPaths.manageContests() },
          { label: contest.title },
        ]}
        title={contest.title}
        badges={<StatusBadge {...contestStatus(contest.status)} />}
        learnerUrl={draft ? undefined : learnPaths.contest(contest.id)}
        actions={<ContestLifecycleActions contest={contest} />}
      />
      {draft ? (
        issues.length > 0 && (
          <Alert variant="warning" title="Not ready to publish">
            <ul className="list-disc space-y-1 pl-4">
              {issues.map((issue) => (
                <li key={issue}>{issue}</li>
              ))}
            </ul>
          </Alert>
        )
      ) : (
        <Alert variant="info">
          Only draft contests can be changed. A published contest can be
          unpublished before it starts, while nobody is registered.
        </Alert>
      )}
      {contest.visibility === "private" && (
        <ContestInviteCode contest={contest} />
      )}
      <Tabs value={tab} onValueChange={setTab} className="gap-6">
        <ContestTabs contest={contest} />
        {/* Stays mounted, so unsaved changes survive a look at another tab. */}
        <TabsContent value="settings" forceMount hidden={tab !== "settings"}>
          <ContestSettings contest={contest} />
        </TabsContent>
        <TabsContent value="exercises" className="space-y-4">
          <Typography variant="small" className="text-muted-foreground">
            Learners see them once the contest starts, in this order.
          </Typography>
          <ContestExercises contest={contest} />
        </TabsContent>
        <TabsContent value="participants" className="space-y-4">
          <Typography variant="small" className="text-muted-foreground">
            Disqualifying or reinstating someone re-ranks the standings. Neither
            is possible once results are final.
          </Typography>
          <ContestParticipants contest={contest} />
        </TabsContent>
        <TabsContent value="history" className="space-y-4">
          <Typography variant="small" className="text-muted-foreground">
            Newest first.
          </Typography>
          <ContestHistory contestId={contest.id} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
