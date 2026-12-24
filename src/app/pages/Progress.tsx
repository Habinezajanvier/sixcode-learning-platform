import { DashboardStats } from "@/app/components/dashboard/DashboardStats";
import { ExerciseProgressSection } from "@/app/components/progress/ExerciseProgressSection";
import { PathProgressSection } from "@/app/components/progress/PathProgressSection";
import { Typography } from "@/app/components/ui/typography";

export function Progress() {
  return (
    <div className="space-y-12">
      <div className="space-y-2">
        <Typography variant="h1">Your progress</Typography>
        <Typography variant="lead">
          Where you are in every path, course and module, and how your exercises
          went.
        </Typography>
      </div>
      <DashboardStats />
      <PathProgressSection />
      <ExerciseProgressSection />
    </div>
  );
}
