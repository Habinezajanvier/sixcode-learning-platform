import { AvailablePathsSection } from "@/app/components/dashboard/AvailablePathsSection";
import { CompletedLessonsSection } from "@/app/components/dashboard/CompletedLessonsSection";
import { DashboardStats } from "@/app/components/dashboard/DashboardStats";
import { EnrolledPathsSection } from "@/app/components/dashboard/EnrolledPathsSection";
import { RecentCoursesSection } from "@/app/components/dashboard/RecentCoursesSection";
import { RecentExercisesSection } from "@/app/components/dashboard/RecentExercisesSection";
import { RecommendationsSection } from "@/app/components/dashboard/RecommendationsSection";
import { Typography } from "@/app/components/ui/typography";
import { useAuth } from "@/app/context/authContext";

// Each section loads and fails on its own, so one slow or broken endpoint never
// blanks the whole dashboard.
export function Dashboard() {
  const { user } = useAuth();
  const firstName = user?.name.split(" ")[0];

  return (
    <div className="space-y-12">
      <div className="space-y-6">
        <div className="space-y-2">
          <Typography variant="h1">
            {firstName ? `Welcome back, ${firstName}` : "Welcome back"}
          </Typography>
          <Typography variant="lead">
            Pick up where you left off, or start something new.
          </Typography>
        </div>
        <DashboardStats />
      </div>

      <div className="grid gap-12 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="space-y-12">
          <EnrolledPathsSection />
          <RecentExercisesSection />
          <CompletedLessonsSection />
        </div>
        <div className="space-y-12">
          <RecommendationsSection />
          <RecentCoursesSection />
        </div>
      </div>

      <AvailablePathsSection />
    </div>
  );
}
