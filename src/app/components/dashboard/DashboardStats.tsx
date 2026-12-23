import { BookOpenCheck, Code2, Route, Trophy } from "lucide-react";
import { Skeleton } from "@/app/components/ui/skeleton";
import { StatGridCard } from "@/app/components/ui/stat-grid-card";
import {
  useEnrollments,
  useExerciseProgress,
  useLessonProgress,
} from "@/app/hooks/progress.hooks";

// Each figure counts rows the backend returned; nothing is derived or scored here.
const count = <T,>(rows: T[] | undefined, keep: (row: T) => boolean) =>
  rows ? String(rows.filter(keep).length) : "—";

export function DashboardStats() {
  const enrollments = useEnrollments();
  const lessons = useLessonProgress();
  const exercises = useExerciseProgress();

  if (enrollments.isPending || lessons.isPending || exercises.isPending)
    return <Skeleton className="h-28 w-full rounded-xl" />;

  return (
    <StatGridCard
      stats={[
        {
          label: "Active paths",
          value: count(enrollments.data, (e) => e.status === "active"),
          icon: Route,
        },
        {
          label: "Lessons completed",
          value: count(lessons.data, (l) => l.status === "completed"),
          icon: BookOpenCheck,
        },
        {
          label: "Exercises passed",
          value: count(exercises.data, (e) => e.status === "passed"),
          icon: Trophy,
        },
        {
          label: "Exercises attempted",
          value: count(exercises.data, () => true),
          icon: Code2,
        },
      ]}
    />
  );
}
