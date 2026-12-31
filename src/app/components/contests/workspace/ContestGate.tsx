import { Link } from "react-router";
import { Button } from "@/app/components/ui/button";
import { EmptyState } from "@/app/components/ui/empty-state";
import { learnPaths } from "@/app/lib/learning";

interface ContestGateProps {
  contestId: string;
  title: string;
  description: string;
}

/** Why a contest exercise can't open, with the way back to the contest. */
export function ContestGate({
  contestId,
  title,
  description,
}: ContestGateProps) {
  return (
    <div className="m-auto w-full max-w-xl p-6">
      <EmptyState
        title={title}
        description={description}
        action={
          <Button asChild variant="neutral">
            <Link to={learnPaths.contest(contestId)}>Back to the contest</Link>
          </Button>
        }
      />
    </div>
  );
}
